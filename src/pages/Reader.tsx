import { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/supabase';
import { ArrowLeft, ChevronLeft, ChevronRight, Bookmark, Settings, Type, MessageSquare, Sparkles, X } from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import ePub from 'epubjs';

type BookRow = Database['public']['Tables']['books']['Row'];

import pdfjsWorker from 'pdfjs-dist/build/pdf.worker.min.mjs?url';
pdfjsLib.GlobalWorkerOptions.workerSrc = pdfjsWorker;

export default function Reader() {
    const { bookId } = useParams<{ bookId: string }>();
    const navigate = useNavigate();
    const [book, setBook] = useState<BookRow | null>(null);
    const [url, setUrl] = useState<string | null>(null);
    const [loading, setLoading] = useState(true);
    const [currentPage, setCurrentPage] = useState<number>(1);
    const [totalPages, setTotalPages] = useState<number>(1);
    const [sessionId, setSessionId] = useState<string | null>(null);
    const canvasRef = useRef<HTMLCanvasElement>(null);
    const textLayerRef = useRef<HTMLDivElement>(null);
    const [pdfDoc, setPdfDoc] = useState<any>(null);
    const viewerRef = useRef<HTMLDivElement>(null);
    const [rendition, setRendition] = useState<any>(null);
    const [showToolbar, setShowToolbar] = useState(false);
    const [toolbarPos, setToolbarPos] = useState({ x: 0, y: 0 });
    const [selectedText, setSelectedText] = useState('');
    const [showNoteModal, setShowNoteModal] = useState(false);
    const [noteContent, setNoteContent] = useState('');
    const [isBookmarked, setIsBookmarked] = useState(false);
    
    // AI Feature States
    const [wordLookup, setWordLookup] = useState<{word: string, definition: string, pos: {x: number, y: number}} | null>(null);
    const [lookupLoading, setLookupLoading] = useState(false);
    const [showSummary, setShowSummary] = useState(false);
    const [summaryLoading, setSummaryLoading] = useState(false);
    const [bookSummary, setBookSummary] = useState('');

    useEffect(() => {
        if (bookId) { loadBookData(); }
        return () => {
            if (sessionId) {
                supabase.from('reading_sessions').update({ ended_at: new Date().toISOString() }).eq('id', sessionId).then(() => console.log('Session ended on unmount'));
            }
        };
    }, [bookId]);

    useEffect(() => {
        if (sessionId && currentPage > 0) {
            supabase.from('reading_sessions').update({ current_page: currentPage, pages_read: currentPage }).eq('id', sessionId).then(() => console.log('Session page updated'));
        }
    }, [currentPage, sessionId]);

    const loadBookData = async () => {
        try {
            setLoading(true);
            const { data: bookData, error: bookError } = await supabase.from('books').select('*').eq('id', bookId).single();
            if (bookError || !bookData) throw new Error('Book not found');
            setBook(bookData);
            const { data: urlData, error: urlError } = await supabase.storage.from('ebooks').createSignedUrl(bookData.file_path, 3600);
            if (urlError || !urlData) throw new Error('Failed to load file URL');
            setUrl(urlData.signedUrl);
            const { data: { user } } = await supabase.auth.getUser();
            if (user) {
                const { data: sessionData } = await supabase.from('reading_sessions').insert({ user_id: user.id, book_id: bookData.id, current_page: 1, started_at: new Date().toISOString() }).select('id').single();
                if (sessionData) setSessionId(sessionData.id);
                checkBookmark(1, user.id);
            }
        } catch (err) {
            console.error('Error loading book:', err);
            alert('Error loading this book');
            navigate('/library');
        }
    };

    const checkBookmark = async (page: number, userId?: string) => {
        if (!bookId) return;
        try {
            const uId = userId || (await supabase.auth.getUser()).data.user?.id;
            if (!uId) return;
            const { data } = await supabase.from('annotations').select('id').eq('book_id', bookId).eq('user_id', uId).eq('page_number', page).eq('type', 'bookmark').maybeSingle();
            setIsBookmarked(!!data);
        } catch (e) { console.error(e); }
    };

    useEffect(() => {
        if (!url || !book) return;
        if (book.format === 'pdf') { initPdf(); } else if (book.format === 'epub') { initEpub(); }
    }, [url, book]);

    useEffect(() => {
        if (pdfDoc && book?.format === 'pdf') { renderPdfPage(); checkBookmark(currentPage); }
    }, [pdfDoc, currentPage]);

    const initPdf = async () => {
        try {
            const loadingTask = pdfjsLib.getDocument(url!);
            const doc = await loadingTask.promise;
            setPdfDoc(doc);
            setTotalPages(doc.numPages);
            setCurrentPage(1);
            if (!book?.total_pages) { await supabase.from('books').update({ total_pages: doc.numPages }).eq('id', book!.id); }
            setLoading(false);
        } catch (e) { console.error('Error loading PDF:', e); setLoading(false); }
    };

    const renderPdfPage = async () => {
        if (!pdfDoc || !canvasRef.current) return;
        try {
            const page = await pdfDoc.getPage(currentPage);
            const container = canvasRef.current?.parentElement;
            const containerWidth = container ? container.clientWidth : window.innerWidth - 64;
            const unscaledViewport = page.getViewport({ scale: 1.0 });
            const scale = Math.max(
                containerWidth / unscaledViewport.width,
                1.0
            );
            const viewport = page.getViewport({ scale });
            const canvas = canvasRef.current;
            const context = canvas.getContext('2d');
            canvas.height = viewport.height;
            canvas.width = viewport.width;
            const renderContext = { canvasContext: context!, viewport };
            await page.render(renderContext).promise;
            
            // Clear previous text layer
            if (textLayerRef.current) {
                textLayerRef.current.innerHTML = '';
                
                // Get text content from PDF page
                const textContent = await page.getTextContent();
                
                // Import TextLayer from pdfjs-dist
                const { TextLayer } = await import('pdfjs-dist');
                
                const textLayer = new TextLayer({
                    textContentSource: textContent,
                    container: textLayerRef.current,
                    viewport: viewport,
                });
                
                await textLayer.render();
                
                // Style the text layer spans to be transparent but selectable
                const spans = textLayerRef.current.querySelectorAll('span');
                spans.forEach(span => {
                    (span as HTMLElement).style.color = 'transparent';
                    (span as HTMLElement).style.position = 'absolute';
                    (span as HTMLElement).style.cursor = 'text';
                    (span as HTMLElement).style.userSelect = 'text';
                    (span as HTMLElement).style.whiteSpace = 'pre';
                });
            }
        } catch (e) { console.error('Error rendering page:', e); }
    };

    const initEpub = () => {
        if (!viewerRef.current) return;
        viewerRef.current.innerHTML = '';
        try {
            const bookInst = ePub(url!);
            const rend = bookInst.renderTo(viewerRef.current, { width: '100%', height: '100%', spread: 'none' });
            rend.display();
            setRendition(rend);
            bookInst.ready.then(() => { setTotalPages(100); setLoading(false); });
            rend.on('relocated', () => { checkBookmark(currentPage); });
            rend.on('selected', (cfiRange: string, contents: any) => {
                rend.book.getRange(cfiRange).then((range: any) => {
                    const text = range.toString();
                    if (text) {
                        const rect = contents.window.getSelection().getRangeAt(0).getBoundingClientRect();
                        const frameOffset = viewerRef.current?.getBoundingClientRect();
                        if (frameOffset) {
                            setToolbarPos({ x: rect.left + frameOffset.left + (rect.width / 2), y: rect.top + frameOffset.top - 40 });
                            setSelectedText(text);
                            setShowToolbar(true);
                        }
                    }
                });
            });
        } catch (e) { console.error('Error loading EPUB:', e); setLoading(false); }
    };

    const handleMouseUp = (e: React.MouseEvent) => {
        setTimeout(() => {
            const selection = window.getSelection();
            const text = selection?.toString().trim();
            if (text && text.length > 1) {
                setSelectedText(text);
                
                // Get position of selection
                const range = selection?.getRangeAt(0);
                const rect = range?.getBoundingClientRect();
                if (rect) {
                    setToolbarPos({ 
                        x: rect.left + rect.width / 2, 
                        y: rect.top - 50
                    });
                } else {
                    setToolbarPos({ x: e.clientX, y: e.clientY - 50 });
                }
                setShowToolbar(true);
            } else {
                setShowToolbar(false);
            }
        }, 10);
    };

    const handleDoubleClick = async (e: React.MouseEvent) => {
        const text = window.getSelection()?.toString().trim();
        if (!text || text.includes(' ')) return; // only single words or short phrases
        
        setWordLookup(null);
        setLookupLoading(true);
        const pos = { x: e.clientX, y: e.clientY };
        
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;
            
            setWordLookup({ word: text, definition: 'Finding definition...', pos });
            
            const context = window.getSelection()?.anchorNode?.textContent?.slice(0, 200) || '';
            
            const { data, error } = await supabase.functions.invoke('gemini-proxy', {
                body: { 
                    action: 'word_lookup', 
                    payload: { word: text, context } 
                }
            });
            
            if (error) throw error;
            
            setWordLookup({ word: text, definition: data.result || 'No definition found.', pos });
            
            if (bookId && data.result) {
                await supabase.from('vocabulary_log').insert({
                    user_id: user.id,
                    word: text,
                    definition: data.result,
                    book_id: bookId,
                    page_number: currentPage
                });
            }
        } catch (err) {
            console.error('Word lookup failed:', err);
            setWordLookup({ word: text, definition: 'Failed to look up word.', pos });
        } finally {
            setLookupLoading(false);
        }
    };

    const handleAiSummary = async () => {
        try {
            setShowSummary(true);
            setSummaryLoading(true);
            setBookSummary('');
            
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;
            
            const { data: highlights } = await supabase
                .from('annotations')
                .select('selected_text, page_number')
                .eq('book_id', bookId)
                .eq('type', 'highlight')
                .eq('user_id', user.id);
                
            if (!highlights || highlights.length === 0) {
                setBookSummary("Add some highlights first to generate an AI summary based on your reading focus.");
                setSummaryLoading(false);
                return;
            }
            
            const { data, error } = await supabase.functions.invoke('gemini-proxy', {
                body: {
                    action: 'book_summary',
                    payload: { 
                        highlights: highlights.map(h => `Page ${h.page_number}: ${h.selected_text}`)
                    }
                }
            });
            
            if (error) throw error;
            setBookSummary(data.result || "AI was unable to generate a summary at this time.");
            
        } catch (err) {
            console.error('Failed to generate summary:', err);
            setBookSummary("An error occurred while generating the summary.");
        } finally {
            setSummaryLoading(false);
        }
    };

    const saveAnnotation = async (type: 'highlight' | 'note' | 'bookmark', color?: string, note?: string) => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user || !bookId) return;
            await supabase.from('annotations').insert({ user_id: user.id, book_id: bookId, page_number: currentPage, type, color: color || '#FDE68A', selected_text: selectedText || null, note_content: note || null });
            if (type === 'bookmark') { setIsBookmarked(true); }
            setShowToolbar(false);
            setSelectedText('');
        } catch (e) { console.error('Failed to save annotation:', e); }
    };

    const handleToggleBookmark = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user || !bookId) return;
            if (isBookmarked) {
                await supabase.from('annotations').delete().eq('book_id', bookId).eq('user_id', user.id).eq('page_number', currentPage).eq('type', 'bookmark');
                setIsBookmarked(false);
            } else { await saveAnnotation('bookmark'); }
        } catch (e) { console.error(e); }
    };

    const handleNextPage = () => {
        if (book?.format === 'pdf') { if (currentPage < totalPages) setCurrentPage(p => p + 1); }
        else if (rendition) { rendition.next(); setCurrentPage(p => p + 1); }
        setShowToolbar(false);
    };

    const handlePrevPage = () => {
        if (book?.format === 'pdf') { if (currentPage > 1) setCurrentPage(p => p - 1); }
        else if (rendition) { rendition.prev(); setCurrentPage(p => Math.max(1, p - 1)); }
        setShowToolbar(false);
    };

    if (loading && !pdfDoc && !rendition) {
        return (
            <div className="h-screen w-full flex flex-col items-center justify-center bg-[#0A0F1E]">
                <div className="w-10 h-10 border-2 border-white/10 border-t-blue-500 rounded-full animate-spin mb-4" />
                <div className="text-slate-400 text-sm">Loading document...</div>
            </div>
        );
    }

    return (
        <div className="flex flex-col h-screen bg-[#0A0F1E] items-center justify-between relative" onMouseUp={handleMouseUp} onDoubleClick={handleDoubleClick}>
            <div className="w-full bg-[#0D1117]/90 backdrop-blur-md border-b border-white/8 flex items-center justify-between px-5 h-14 shrink-0 z-10 relative">
                <div className="absolute bottom-0 left-0 h-[2px] bg-blue-500/60 transition-all duration-300" style={{ width: `${Math.max(0, Math.min(100, (currentPage / (totalPages || 1)) * 100))}%` }} />
                
                <div className="flex items-center space-x-4">
                    <button onClick={() => { if (sessionId) { supabase.from('reading_sessions').update({ ended_at: new Date().toISOString() }).eq('id', sessionId); } navigate('/library'); }} className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all group">
                        <ArrowLeft className="w-5 h-5 group-hover:-translate-x-0.5 transition-transform" />
                    </button>
                    <span className="text-white font-medium text-sm line-clamp-1">{book?.title || 'Reading...'}</span>
                </div>
                <div className="flex items-center space-x-2">
                    <button onClick={handleToggleBookmark} className={`hidden sm:flex ${isBookmarked ? 'text-blue-400 bg-blue-500/15 p-2 rounded-xl' : 'text-slate-400 hover:text-white hover:bg-white/5 p-2 rounded-xl'}`} title="Bookmark Page">
                        <Bookmark className={`w-5 h-5 ${isBookmarked ? 'fill-current' : ''}`} />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all hidden sm:flex" title="Appearance">
                        <Type className="w-5 h-5" />
                    </button>
                    <button onClick={handleAiSummary} className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all hidden sm:flex" title="Generate AI Summary from Highlights">
                        <Sparkles className="w-5 h-5" />
                    </button>
                    <button className="p-2 text-slate-400 hover:text-white hover:bg-white/5 rounded-xl transition-all" title="Settings">
                        <Settings className="w-5 h-5" />
                    </button>
                </div>
            </div>
            
            <div className="flex-1 w-full overflow-y-auto overflow-x-hidden flex justify-center bg-[#0D0D0D] transition-colors p-4">
                {book?.format === 'pdf' ? (
                    <div 
                        className="bg-white shadow-xl w-full overflow-hidden self-start relative"
                        style={{ userSelect: 'text' }}
                    >
                        <canvas ref={canvasRef} className="block w-full max-w-full" />
                        <div
                            ref={textLayerRef}
                            className="absolute top-0 left-0 w-full h-full"
                            style={{
                                userSelect: 'text',
                                WebkitUserSelect: 'text',
                                cursor: 'text',
                                zIndex: 2,
                            }}
                        />
                    </div>
                ) : (
                    <div className="w-full max-w-3xl h-full shadow-xl overflow-hidden relative bg-white rounded-none" ref={viewerRef}></div>
                )}
            </div>
            
            {showToolbar && (
                <div
                    className="fixed z-50 flex items-center gap-1 p-2 rounded-2xl shadow-2xl"
                    style={{ 
                        top: toolbarPos.y, 
                        left: toolbarPos.x,
                        transform: 'translateX(-50%)',
                        backgroundColor: '#0D1117',
                        border: '1px solid rgba(255,255,255,0.15)'
                    }}
                >
                    {/* Highlight colors */}
                    <div className="flex items-center gap-1 pr-2 border-r border-white/10">
                        <button 
                            onClick={() => saveAnnotation('highlight', '#FDE68A')}
                            className="group relative w-7 h-7 rounded-lg hover:scale-110 transition-transform"
                            style={{ backgroundColor: '#FDE68A' }}
                            title="Yellow"
                        />
                        <button 
                            onClick={() => saveAnnotation('highlight', '#A7F3D0')}
                            className="group relative w-7 h-7 rounded-lg hover:scale-110 transition-transform"
                            style={{ backgroundColor: '#A7F3D0' }}
                            title="Green"
                        />
                        <button 
                            onClick={() => saveAnnotation('highlight', '#FBCFE8')}
                            className="group relative w-7 h-7 rounded-lg hover:scale-110 transition-transform"
                            style={{ backgroundColor: '#FBCFE8' }}
                            title="Pink"
                        />
                        <button 
                            onClick={() => saveAnnotation('highlight', '#BAE6FD')}
                            className="group relative w-7 h-7 rounded-lg hover:scale-110 transition-transform"
                            style={{ backgroundColor: '#BAE6FD' }}
                            title="Blue"
                        />
                    </div>
                    {/* Note button */}
                    <button
                        onClick={() => { setShowNoteModal(true); setShowToolbar(false); }}
                        className="p-1.5 text-slate-400 hover:text-white hover:bg-white/10 rounded-lg transition-all"
                        title="Add Note"
                    >
                        <MessageSquare className="w-4 h-4" />
                    </button>
                </div>
            )}
            
            {showNoteModal && (
                <div className="absolute inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
                    <div className="bg-[#0D1117] border border-white/10 rounded-2xl p-6 w-full max-w-md shadow-2xl">
                        <h3 className="text-white font-semibold text-lg mb-2">Add Note</h3>
                        <p className="text-slate-500 text-xs italic mb-4 line-clamp-2 bg-white/4 rounded-lg p-3 border border-white/8">"{selectedText}"</p>
                        <textarea value={noteContent} onChange={(e) => setNoteContent(e.target.value)} className="bg-white/5 border border-white/10 rounded-xl p-3 text-sm text-white placeholder:text-slate-500 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 outline-none resize-none h-32 w-full mb-4" placeholder="Type your note here..." autoFocus />
                        <div className="flex justify-end space-x-3">
                            <button onClick={() => { setShowNoteModal(false); setNoteContent(''); }} className="text-slate-400 hover:text-white px-4 py-2 text-sm hover:bg-white/5 rounded-xl transition-all">Cancel</button>
                            <button onClick={() => { saveAnnotation('note', undefined, noteContent); setShowNoteModal(false); setNoteContent(''); }} className="bg-blue-600 hover:bg-blue-500 text-white px-4 py-2 text-sm font-semibold rounded-xl transition-all">Save Note</button>
                        </div>
                    </div>
                </div>
            )}
            
            {wordLookup && (
                <div 
                    className="absolute z-50 bg-[#0D1117] border border-white/10 rounded-xl p-4 shadow-2xl max-w-xs transform -translate-x-1/2 mt-4" 
                    style={{ top: wordLookup.pos.y, left: wordLookup.pos.x }}
                >
                    <button onClick={() => setWordLookup(null)} className="absolute top-2 right-2 text-slate-500 hover:text-white"><X className="w-4 h-4" /></button>
                    <h4 className="text-white font-bold text-sm mb-1">{wordLookup.word}</h4>
                    {lookupLoading && wordLookup.definition === 'Finding definition...' ? (
                        <div className="flex items-center text-slate-400 text-xs mt-2">
                            <div className="w-3 h-3 border-2 border-white/10 border-t-blue-500 rounded-full animate-spin mr-2" /> Working...
                        </div>
                    ) : (
                        <p className="text-slate-300 text-sm leading-relaxed">{wordLookup.definition}</p>
                    )}
                </div>
            )}
            
            {showSummary && (
                <div className="absolute top-14 bottom-16 right-0 w-full md:w-[400px] bg-[#0D1117] border-l border-white/10 z-40 shadow-2xl flex flex-col transform transition-transform animate-in slide-in-from-right">
                    <div className="p-4 border-b border-white/8 flex justify-between items-center bg-[#0D1117]">
                        <div className="flex items-center text-white font-semibold">
                            <Sparkles className="w-4 h-4 mr-2 text-blue-400" /> AI Book Insights
                        </div>
                        <button onClick={() => setShowSummary(false)} className="p-1 hover:bg-white/10 rounded-lg text-slate-400"><X className="w-5 h-5" /></button>
                    </div>
                    <div className="flex-1 overflow-y-auto p-6">
                        {summaryLoading ? (
                            <div className="flex flex-col items-center justify-center h-full space-y-4">
                                <div className="w-8 h-8 border-2 border-white/10 border-t-blue-500 rounded-full animate-spin" />
                                <p className="text-slate-400 text-sm">Analyzing your highlights...</p>
                            </div>
                        ) : (
                            <div className="prose prose-invert prose-sm max-w-none text-slate-300">
                                {bookSummary.split('\n').map((paragraph, i) => (
                                    <p key={i} className="mb-4 leading-relaxed">{paragraph}</p>
                                ))}
                            </div>
                        )}
                    </div>
                </div>
            )}
            
            <div className="w-full bg-[#0D1117]/90 backdrop-blur-md border-t border-white/8 flex items-center justify-center shrink-0 px-4 gap-5 h-16 z-10">
                <button onClick={handlePrevPage} disabled={currentPage <= 1 && book?.format === 'pdf'} className="p-2.5 bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white rounded-xl disabled:opacity-30 transition-all">
                    <ChevronLeft className="w-5 h-5" />
                </button>
                <div className="flex items-center space-x-2">
                    <input type="number" value={currentPage} onChange={(e) => { const p = parseInt(e.target.value); if (p >= 1 && p <= totalPages) setCurrentPage(p); }} className="w-14 text-center bg-white/5 border border-white/10 rounded-xl text-white text-sm py-1.5 focus:border-blue-500/50 outline-none appearance-none" />
                    <span className="text-slate-500 text-sm hidden sm:inline">of {book?.format === 'pdf' ? totalPages : '??'}</span>
                </div>
                <button onClick={handleNextPage} disabled={currentPage >= totalPages && book?.format === 'pdf'} className="p-2.5 bg-white/5 border border-white/10 text-slate-300 hover:bg-white/10 hover:text-white rounded-xl disabled:opacity-30 transition-all">
                    <ChevronRight className="w-5 h-5" />
                </button>
            </div>
        </div>
    );
}
