import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/supabase';
import BookCard from '@/components/books/BookCard';
import UploadModal from '@/components/books/UploadModal';
import { Search, Filter, Plus, Clock, BookMarked, Layers } from 'lucide-react';

type BookRow = Database['public']['Tables']['books']['Row'];
type SessionRow = Database['public']['Tables']['reading_sessions']['Row'];

export default function Library() {
    const [books, setBooks] = useState<BookRow[]>([]);
    const [sessions, setSessions] = useState<Record<string, SessionRow>>({});
    const [loading, setLoading] = useState(true);
    const [searchQuery, setSearchQuery] = useState('');
    const [filter, setFilter] = useState<'all' | 'recent' | 'favorites'>('all');
    const [isUploadOpen, setIsUploadOpen] = useState(false);
    const [userPlan, setUserPlan] = useState<'free' | 'pro' | 'institution'>('free');

    useEffect(() => {
        fetchLibraryData();
    }, []);

    const fetchLibraryData = async () => {
        setLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;
            const [profilesRes, booksRes, sessionsRes] = await Promise.all([
                supabase.from('profiles').select('plan').eq('id', user.id).single(),
                supabase.from('books').select('*').eq('user_id', user.id).order('uploaded_at', { ascending: false }),
                supabase.from('reading_sessions').select('*').eq('user_id', user.id)
            ]);
            if (profilesRes.data) setUserPlan(profilesRes.data.plan as any);
            if (booksRes.data) setBooks(booksRes.data);
            if (sessionsRes.data) {
                const sessionMap: Record<string, SessionRow> = {};
                sessionsRes.data.forEach(s => {
                    if (!sessionMap[s.book_id] || new Date(s.started_at) > new Date(sessionMap[s.book_id].started_at)) {
                        sessionMap[s.book_id] = s;
                    }
                });
                setSessions(sessionMap);
            }
        } catch (error) {
            console.error('Error fetching library:', error);
        } finally {
            setLoading(false);
        }
    };

    const filteredBooks = books.filter(book => {
        const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
            (book.author?.toLowerCase().includes(searchQuery.toLowerCase()));
        if (!matchesSearch) return false;
        if (filter === 'favorites') return book.is_favorite;
        if (filter === 'recent') return !!sessions[book.id];
        return true;
    });

    return (
        <div className="h-full flex flex-col">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="text-3xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>Library</h1>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Manage and read your collection</p>
                </div>
                <button onClick={() => setIsUploadOpen(true)} className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 transition-all hover:shadow-lg hover:shadow-blue-500/25">
                    <Plus className="w-5 h-5" />Add Book
                </button>
            </div>

            <UploadModal isOpen={isUploadOpen} onClose={() => setIsUploadOpen(false)} onSuccess={fetchLibraryData} userPlan={userPlan} bookCount={books.length} />

            <div className="flex flex-col md:flex-row gap-8 flex-1">
                <div className="w-full md:w-52 space-y-1">
                    <div className="text-xs font-semibold uppercase tracking-widest mb-3 px-1" style={{ color: 'var(--text-secondary)' }}>Browse</div>
                    <button onClick={() => setFilter('all')} className={`w-full flex items-center ${filter === 'all' ? 'bg-blue-500/15 text-blue-400 border-l-2 border-blue-500 rounded-r-xl rounded-l-none pl-[14px] py-2.5' : 'hover:bg-black/5 hover:text-blue-500 rounded-xl px-3 py-2.5 transition-all duration-200'}`} style={filter !== 'all' ? { color: 'var(--text-secondary)' } : {}}>
                        <Layers className="w-4 h-4 mr-3" /> All Books
                        <span className="ml-auto text-xs rounded-full px-2 py-0.5" style={{ backgroundColor: 'var(--bg-card)', color: 'var(--text-secondary)' }}>{books.length}</span>
                    </button>
                    <button onClick={() => setFilter('recent')} className={`w-full flex items-center ${filter === 'recent' ? 'bg-blue-500/15 text-blue-400 border-l-2 border-blue-500 rounded-r-xl rounded-l-none pl-[14px] py-2.5' : 'hover:bg-black/5 hover:text-blue-500 rounded-xl px-3 py-2.5 transition-all duration-200'}`} style={filter !== 'recent' ? { color: 'var(--text-secondary)' } : {}}>
                        <Clock className="w-4 h-4 mr-3" /> Recently Read
                    </button>
                    <button onClick={() => setFilter('favorites')} className={`w-full flex items-center ${filter === 'favorites' ? 'bg-blue-500/15 text-blue-400 border-l-2 border-blue-500 rounded-r-xl rounded-l-none pl-[14px] py-2.5' : 'hover:bg-black/5 hover:text-blue-500 rounded-xl px-3 py-2.5 transition-all duration-200'}`} style={filter !== 'favorites' ? { color: 'var(--text-secondary)' } : {}}>
                        <BookMarked className="w-4 h-4 mr-3" /> Favorites
                    </button>
                </div>

                <div className="flex-1">
                    <div className="flex items-center space-x-4 mb-6">
                        <div className="relative flex-1 max-w-md">
                            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                            <input type="text" placeholder="Find a book in your collection..." value={searchQuery} onChange={(e) => setSearchQuery(e.target.value)} className="w-full border rounded-xl pl-9 pr-4 py-2.5 text-sm focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 outline-none transition-all placeholder:opacity-70" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
                        </div>
                        <button className="border rounded-xl p-2.5 hover:opacity-80 transition-all" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                            <Filter className="w-4 h-4" />
                        </button>
                    </div>

                    {loading ? (
                        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                            {[1, 2, 3, 4, 5].map(i => (
                                <div key={i} className="animate-pulse rounded-2xl aspect-[2/3] relative overflow-hidden" style={{ backgroundColor: 'var(--bg-card)' }}>
                                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/5 to-transparent animate-[shimmer_2s_infinite]" />
                                </div>
                            ))}
                        </div>
                    ) : filteredBooks.length > 0 ? (
                        <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                            {filteredBooks.map(book => (
                                <BookCard key={book.id} book={book} session={sessions[book.id]} />
                            ))}
                        </div>
                    ) : (
                        <div className="text-center py-20">
                            <div className="w-20 h-20 rounded-2xl border flex items-center justify-center mx-auto mb-5" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                                <BookMarked className="w-10 h-10 text-slate-600" />
                            </div>
                            <h3 className="font-semibold text-lg mb-2" style={{ color: 'var(--text-primary)' }}>No books found</h3>
                            <p className="text-sm max-w-xs mx-auto" style={{ color: 'var(--text-secondary)' }}>
                                {searchQuery ? "We couldn't find anything matching your search." : "Your library is empty. Add a PDF or EPUB file to start reading."}
                            </p>
                            {!searchQuery && (
                                <button onClick={() => setIsUploadOpen(true)} className="text-blue-400 hover:text-blue-300 font-medium mt-5 inline-flex items-center gap-1 transition-colors">
                                    <Plus className="w-4 h-4" />Upload your first book
                                </button>
                            )}
                        </div>
                    )}
                </div>
            </div>
            <style>{`
                @keyframes shimmer {
                    0% { transform: translateX(-100%); }
                    100% { transform: translateX(100%); }
                }
            `}</style>
        </div>
    );
}
