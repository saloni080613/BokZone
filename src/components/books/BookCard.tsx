import { Link } from 'react-router-dom';
import { Star, FileText, Book } from 'lucide-react';
import type { Database } from '@/types/supabase';

type BookRow = Database['public']['Tables']['books']['Row'];
type ReadingSessionRow = Database['public']['Tables']['reading_sessions']['Row'];

interface BookCardProps {
    book: BookRow;
    session?: ReadingSessionRow;
}

export default function BookCard({ book, session }: BookCardProps) {
    const isPdf = book.format === 'pdf';
    const progress = session && book.total_pages
        ? Math.round((session.pages_read / book.total_pages) * 100)
        : 0;

    return (
        <Link to={`/library/${book.id}`} className="group flex flex-col bg-[#0F1929] rounded-2xl overflow-hidden border border-white/8 hover:border-blue-500/40 hover:shadow-2xl hover:shadow-blue-500/10 transition-all duration-300 transform hover:-translate-y-1 relative">
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-blue-500/60 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 z-10" />

            <div className="relative aspect-[3/4] w-full bg-gradient-to-br from-[#0D1929] to-[#0A1520] flex items-center justify-center overflow-hidden">
                {!book.cover_url && (
                    <div className="absolute inset-0 flex justify-between px-8 py-4 opacity-50 z-0 pointer-events-none">
                        <div className="w-[1px] h-full bg-white/5"></div>
                        <div className="w-[1px] h-full bg-white/5"></div>
                        <div className="w-[1px] h-full bg-white/5"></div>
                    </div>
                )}

                {book.cover_url ? (
                    <img src={book.cover_url} alt={book.title} className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 z-10" />
                ) : (
                    <div className="text-center p-4 z-10">
                        <span className="text-white/30 font-semibold text-xs text-center block px-4">{book.title}</span>
                    </div>
                )}

                <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-[#0F1929] to-transparent z-20" />

                {/* Format Badge */}
                <div className="absolute top-2 right-2 flex items-center bg-black/60 backdrop-blur-md border border-white/10 text-white/70 text-[10px] font-bold tracking-widest rounded-lg px-2 py-1 z-30">
                    {isPdf ? <FileText className="w-3 h-3 mr-1" /> : <Book className="w-3 h-3 mr-1" />}
                    {book.format.toUpperCase()}
                </div>

                {/* Favorite Star */}
                {book.is_favorite && (
                    <div className="absolute top-2 left-2 text-yellow-400 drop-shadow-[0_0_6px_rgba(250,204,21,0.6)] z-30">
                        <Star className="w-5 h-5 fill-current" />
                    </div>
                )}
            </div>

            <div className="p-4 flex-1 flex flex-col bg-[#0F1929] z-20">
                <h3 className="font-semibold text-white text-sm line-clamp-1 group-hover:text-blue-400 transition-colors duration-200">{book.title}</h3>
                <p className="text-xs text-slate-500 mt-0.5 line-clamp-1">{book.author || 'Unknown Author'}</p>

                <div className="mt-auto pt-4">
                    <div className="flex justify-between text-[10px] text-slate-500 mb-1.5">
                        <span>{progress}% read</span>
                        {session?.current_page && <span>p. {session.current_page}</span>}
                    </div>
                    <div className="w-full h-1 bg-white/5 rounded-full overflow-hidden">
                        <div
                            className="h-full bg-gradient-to-r from-blue-600 to-blue-400 shadow-sm shadow-blue-500/50 transition-all duration-500 ease-out"
                            style={{ width: `${progress}%` }}
                        />
                    </div>
                </div>
            </div>
        </Link>
    );
}
