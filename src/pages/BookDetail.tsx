import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/supabase';
import { ArrowLeft, BookOpen, Clock, Trash2, Edit3, Bookmark, AlertCircle } from 'lucide-react';

type BookRow = Database['public']['Tables']['books']['Row'];

export default function BookDetail() {
    const { bookId } = useParams<{ bookId: string }>();
    const navigate = useNavigate();
    const [book, setBook] = useState<BookRow | null>(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (bookId) fetchBook();
    }, [bookId]);

    const fetchBook = async () => {
        try {
            const { data, error } = await supabase.from('books').select('*').eq('id', bookId).single();
            if (error) throw error;
            setBook(data);
        } catch (error) {
            console.error('Error fetching book:', error);
        } finally {
            setLoading(false);
        }
    };

    const handleDelete = async () => {
        if (!confirm('Are you sure you want to delete this book? This will also remove all your annotations and reading history.')) return;
        try {
            if (book?.file_path) {
                await supabase.storage.from('ebooks').remove([book.file_path]);
            }
            await supabase.from('books').delete().eq('id', bookId);
            navigate('/library');
        } catch (error) {
            console.error('Error deleting book:', error);
            alert('Failed to delete book');
        }
    };

    if (loading) return (
        <div className="min-h-screen bg-[#0A0F1E] flex items-center justify-center">
            <div className="w-8 h-8 border-2 border-white/10 border-t-blue-500 rounded-full animate-spin"></div>
        </div>
    );
    
    if (!book) return <div className="text-slate-400 text-center py-20">Book not found</div>;

    return (
        <div className="max-w-5xl mx-auto pb-16 px-4">
            <button onClick={() => navigate('/library')} className="flex items-center gap-1.5 text-slate-400 hover:text-white text-sm font-medium mb-8 transition-colors group">
                <ArrowLeft className="w-4 h-4 group-hover:-translate-x-0.5 transition-transform" /> Back to Library
            </button>
            <div className="bg-[#0D1117] border border-white/8 rounded-2xl overflow-hidden shadow-2xl shadow-black/40">
                <div className="p-6 sm:p-10 flex flex-col md:flex-row gap-8">
                    <div className="w-full md:w-1/3 max-w-[280px] shrink-0 mx-auto md:mx-0">
                        <div className="aspect-[2/3] w-full bg-gradient-to-br from-[#0D1829] to-[#0A1520] rounded-xl overflow-hidden shadow-lg border border-gray-200/50 dark:border-gray-700/50 relative">
                            {book.cover_url ? (
                                <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover" />
                            ) : (
                                <div className="w-full h-full flex items-center justify-center p-6 text-center">
                                    <span className="text-white/25 font-bold text-sm text-center">{book.title}</span>
                                </div>
                            )}
                        </div>
                        <button onClick={() => navigate(`/read/${book.id}`)} className="w-full mt-5 bg-blue-600 hover:bg-blue-500 text-white py-3 rounded-xl font-semibold flex items-center justify-center gap-2 transition-all hover:shadow-lg hover:shadow-blue-500/25">
                            <BookOpen className="w-5 h-5" />Continue Reading
                        </button>
                    </div>
                    <div className="flex-1 space-y-6">
                        <div>
                            <div className="flex justify-between items-start gap-4">
                                <h1 className="text-white font-bold text-3xl sm:text-4xl leading-tight">{book.title}</h1>
                                <div className="flex space-x-2 shrink-0">
                                    <button className="p-2 text-slate-500 hover:text-white hover:bg-white/5 rounded-xl transition-all">
                                        <Edit3 className="w-5 h-5" />
                                    </button>
                                    <button onClick={handleDelete} className="p-2 text-slate-500 hover:text-red-400 hover:bg-red-500/10 rounded-xl transition-all">
                                        <Trash2 className="w-5 h-5" />
                                    </button>
                                </div>
                            </div>
                            <p className="text-slate-400 text-lg mt-1">{book.author || 'Unknown Author'}</p>
                        </div>
                        <div className="flex flex-wrap gap-3">
                            <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full px-3 py-1 text-xs font-semibold">{book.format.toUpperCase()}</span>
                            <span className="bg-white/5 text-slate-400 border border-white/8 rounded-full px-3 py-1 text-xs">{book.file_size_bytes ? `${(book.file_size_bytes / (1024 * 1024)).toFixed(1)} MB` : 'Unknown Size'}</span>
                            <span className="bg-white/5 text-slate-400 border border-white/8 rounded-full px-3 py-1 text-xs flex items-center gap-1"><Clock className="w-4 h-4" />Added {new Date(book.uploaded_at).toLocaleDateString()}</span>
                        </div>
                        <div className="border-t border-white/8 pt-6">
                            <h3 className="text-white font-semibold text-base mb-4">Reading Progress</h3>
                            <div className="bg-white/4 border border-white/8 rounded-xl p-5">
                                <div className="flex justify-between text-sm font-medium mb-2">
                                    <span className="text-slate-300 text-sm font-medium">0% completed</span>
                                    <span className="text-slate-500 text-sm">0 / {book.total_pages || '?'} pages</span>
                                </div>
                                <div className="w-full h-1.5 bg-white/8 rounded-full overflow-hidden">
                                    <div className="h-full bg-gradient-to-r from-blue-600 to-blue-400 w-0" />
                                </div>
                            </div>
                        </div>
                        <div className="border-t border-white/8 pt-6">
                            <h3 className="text-white font-semibold text-base flex items-center gap-2 mb-4">
                                <Bookmark className="w-5 h-5 text-slate-400" />Annotations
                            </h3>
                            <div className="bg-white/4 border border-white/8 rounded-xl p-8 flex flex-col items-center text-center">
                                <AlertCircle className="text-slate-600 w-10 h-10 mb-3" />
                                <h4 className="text-white font-medium mb-1">No annotations yet</h4>
                                <p className="text-slate-400 text-sm max-w-xs">Start reading and highlight text or add notes. They will appear here automatically.</p>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
