import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import type { Database } from '@/types/supabase';
import { Bookmark, MessageSquare, ExternalLink, Download, Search } from 'lucide-react';
import { Link } from 'react-router-dom';
import PlanGate from '@/components/PlanGate';

type AnnotationRow = Database['public']['Tables']['annotations']['Row'];
interface AnnotationWithBook extends AnnotationRow { books: { title: string } | null; }

export default function AnnotationsHub() {
    const [annotations, setAnnotations] = useState<AnnotationWithBook[]>([]);
    const [loading, setLoading] = useState(true);
    const [search, setSearch] = useState('');
    const [filterType, setFilterType] = useState<string>('all');
    const [userPlan, setUserPlan] = useState<'free' | 'pro' | 'institution'>('free');

    useEffect(() => { fetchAnnotations(); }, []);

    const fetchAnnotations = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;
            const profileRes = await supabase.from('profiles').select('plan').eq('id', user.id).single();
            if (profileRes.data) setUserPlan(profileRes.data.plan as any);
            const { data, error } = await supabase.from('annotations').select(`*, books ( title )`).eq('user_id', user.id).order('created_at', { ascending: false });
            if (error) throw error;
            setAnnotations(data as unknown as AnnotationWithBook[]);
        } catch (e) { console.error(e); } finally { setLoading(false); }
    };

    const filtered = annotations.filter(a => {
        if (filterType !== 'all' && a.type !== filterType) return false;
        if (search) {
            const q = search.toLowerCase();
            return (a.selected_text?.toLowerCase().includes(q) || a.note_content?.toLowerCase().includes(q) || a.books?.title?.toLowerCase().includes(q));
        }
        return true;
    });

    const handleExport = () => {
        const md = filtered.map(a => {
            let res = `### ${a.books?.title} (Page ${a.page_number})\n`;
            if (a.type === 'highlight') res += `> ${a.selected_text}\n`;
            if (a.type === 'note') res += `> ${a.selected_text}\n\n**Note:** ${a.note_content}\n`;
            if (a.type === 'bookmark') res += `*Bookmark*\n`;
            return res + '\n---\n';
        }).join('\n');
        const blob = new Blob([md], { type: 'text/markdown' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url; a.download = 'bokzone_annotations.md'; a.click();
        URL.revokeObjectURL(url);
    };

    return (
        <div className="max-w-7xl mx-auto h-full flex flex-col">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4">
                <div>
                    <h1 className="font-bold text-3xl tracking-tight" style={{ color: 'var(--text-primary)' }}>Annotations Hub</h1>
                    <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Search, filter, and export all your highlights and notes.</p>
                </div>
                <PlanGate userPlan={userPlan} featureName="Markdown Export">
                    <button onClick={handleExport} className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-xl font-semibold flex items-center gap-2 transition-all hover:shadow-lg hover:shadow-blue-500/25">
                        <Download className="w-4 h-4" />Export to Markdown
                    </button>
                </PlanGate>
            </div>
            
            <div className="border rounded-2xl p-4 mb-8 flex flex-col sm:flex-row gap-4" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                <div className="relative flex-1">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: 'var(--text-secondary)' }} />
                    <input type="text" placeholder="Search in highlights, notes, or books..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full pl-9 pr-4 py-2.5 border rounded-xl text-sm focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 outline-none" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
                </div>
                <select value={filterType} onChange={(e) => setFilterType(e.target.value)} className="border rounded-xl py-2.5 px-4 text-sm outline-none focus:border-blue-500/50 appearance-none cursor-pointer" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                    <option value="all">All Types</option>
                    <option value="highlight">Highlights</option>
                    <option value="note">Notes</option>
                    <option value="bookmark">Bookmarks</option>
                </select>
            </div>
            
            {loading ? (
                <div className="flex-1 flex justify-center py-20"><div className="animate-spin rounded-full h-8 w-8 border-2 border-white/10 border-t-blue-500"></div></div>
            ) : filtered.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-max">
                    {filtered.map(a => (
                        <div key={a.id} className="border rounded-2xl p-5 transition-all duration-200 relative group hover:opacity-90" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                            <Link to={`/read/${a.book_id}?page=${a.page_number}`} className="absolute top-4 right-4 p-1.5 hover:text-blue-400 hover:bg-blue-500/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all" style={{ color: 'var(--text-secondary)' }}>
                                <ExternalLink className="w-4 h-4" />
                            </Link>
                            <div className="text-xs font-semibold uppercase tracking-widest mb-3 truncate pr-8" style={{ color: 'var(--text-secondary)' }}>{a.books?.title || 'Unknown Book'}</div>
                            
                            {a.type === 'highlight' && (
                                <div>
                                    <div className="flex items-center text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
                                        <div className="w-3 h-3 rounded-full mr-2" style={{ backgroundColor: a.color || '#FDE68A' }}></div> Highlight • Page {a.page_number}
                                    </div>
                                    <p className="text-sm leading-relaxed italic line-clamp-4 border-l-2 pl-3" style={{ borderColor: a.color || '#FDE68A', color: 'var(--text-primary)' }}>"{a.selected_text}"</p>
                                </div>
                            )}
                            
                            {a.type === 'note' && (
                                <div>
                                    <div className="flex items-center text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
                                        <MessageSquare className="w-3 h-3 mr-2 text-blue-400" /> Note • Page {a.page_number}
                                    </div>
                                    <p className="bg-blue-500/8 border-l-2 border-blue-500 rounded-r-xl p-3 text-sm line-clamp-3 mb-3" style={{ color: 'var(--text-primary)' }}>{a.note_content}</p>
                                    <p className="text-xs italic line-clamp-2" style={{ color: 'var(--text-secondary)' }}>Re: "{a.selected_text}"</p>
                                </div>
                            )}
                            
                            {a.type === 'bookmark' && (
                                <div>
                                    <div className="flex items-center text-xs mb-3" style={{ color: 'var(--text-secondary)' }}>
                                        <Bookmark className="w-3 h-3 mr-2 text-blue-400" /> Bookmark • Page {a.page_number}
                                    </div>
                                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Page {a.page_number}</p>
                                </div>
                            )}
                            
                            <div className="border-t mt-4 pt-3 text-xs" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                                {new Date(a.created_at || '').toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                            </div>
                        </div>
                    ))}
                </div>
            ) : (
                <div className="text-center py-20 border rounded-2xl flex-1 flex flex-col justify-center items-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                    <div className="w-16 h-16 rounded-2xl flex items-center justify-center mb-4" style={{ backgroundColor: 'var(--bg-app)' }}>
                        <MessageSquare className="w-8 h-8" style={{ color: 'var(--text-secondary)' }} />
                    </div>
                    <h3 className="font-medium mb-2" style={{ color: 'var(--text-primary)' }}>No annotations found</h3>
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>You haven't added any {filterType !== 'all' ? filterType + 's' : 'annotations'} yet or your search didn't match.</p>
                </div>
            )}
        </div>
    );
}
