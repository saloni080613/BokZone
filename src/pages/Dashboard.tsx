import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { BookOpen, Clock, Zap, Target } from 'lucide-react';
import {
    BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
    PieChart, Pie, Cell, LineChart, Line
} from 'recharts';

export default function Dashboard() {
    const [stats, setStats] = useState({
        totalBooks: 0, streak: 0, minsToday: 0, pagesWeek: 0
    });
    const [dailyData, setDailyData] = useState([
        { name: 'Mon', mins: 0 }, { name: 'Tue', mins: 0 },
        { name: 'Wed', mins: 0 }, { name: 'Thu', mins: 0 },
        { name: 'Fri', mins: 0 }, { name: 'Sat', mins: 0 },
        { name: 'Sun', mins: 0 },
    ]);
    const [genreData, setGenreData] = useState<{name: string, value: number}[]>([]);
    const COLORS = ['#3b82f6', '#8b5cf6', '#10b981', '#f59e0b'];
    const [monthlyData, setMonthlyData] = useState<{name: string, pages: number}[]>([]);
    
    useEffect(() => { fetchStats(); }, []);
    
    const fetchStats = async () => {
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;
            
            const { count: booksCount } = await supabase.from('books').select('*', { count: 'exact', head: true }).eq('user_id', user.id);
            
            // 1. Daily Reading Data
            const sevenDaysAgo = new Date();
            sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);
            const { data: sessions } = await supabase
                .from('reading_sessions')
                .select('started_at, duration_seconds, pages_read')
                .eq('user_id', user.id)
                .gte('started_at', sevenDaysAgo.toISOString())
                .not('ended_at', 'is', null);

            const dayNames = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
            const dayMap: Record<string, number> = {
                Mon:0, Tue:0, Wed:0, Thu:0, Fri:0, Sat:0, Sun:0
            };
            sessions?.forEach(s => {
                const day = dayNames[new Date(s.started_at).getDay()];
                dayMap[day] = (dayMap[day] || 0) + Math.round((s.duration_seconds || 0) / 60);
            });
            const orderedDays = ['Mon','Tue','Wed','Thu','Fri','Sat','Sun'];
            setDailyData(orderedDays.map(name => ({ name, mins: dayMap[name] })));

            // 2. Genre Data
            const { data: booksData } = await supabase
                .from('books')
                .select('genre')
                .eq('user_id', user.id);
            const genreCount: Record<string, number> = {};
            booksData?.forEach(book => {
                book.genre?.forEach((g: string) => {
                    if (g) genreCount[g] = (genreCount[g] || 0) + 1;
                });
            });
            const genreChartData = Object.entries(genreCount)
                .map(([name, value]) => ({ name, value }))
                .sort((a, b) => b.value - a.value)
                .slice(0, 6);
            setGenreData(genreChartData.length > 0 ? genreChartData : [{ name: 'No genres yet', value: 1 }]);

            // 3. Monthly Data
            const sixMonthsAgo = new Date();
            sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
            const { data: monthlySessions } = await supabase
                .from('reading_sessions')
                .select('started_at, pages_read')
                .eq('user_id', user.id)
                .gte('started_at', sixMonthsAgo.toISOString())
                .not('ended_at', 'is', null);
            const monthNames = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'];
            const monthlyMap: Record<string, number> = {};
            monthlySessions?.forEach(s => {
                const month = monthNames[new Date(s.started_at).getMonth()];
                monthlyMap[month] = (monthlyMap[month] || 0) + (s.pages_read || 0);
            });
            const monthlyChartData = Object.entries(monthlyMap)
                .map(([name, pages]) => ({ name, pages }));
            setMonthlyData(monthlyChartData);

            // 4. Stats Calculations
            const today = new Date().toDateString();
            const minsToday = Math.round(
                (sessions?.filter(s => new Date(s.started_at).toDateString() === today)
                .reduce((sum, s) => sum + (s.duration_seconds || 0), 0) || 0) / 60
            );

            const pagesWeek = sessions?.reduce((sum, s) => sum + (s.pages_read || 0), 0) || 0;

            const { data: allSessions } = await supabase
                .from('reading_sessions')
                .select('started_at')
                .eq('user_id', user.id)
                .not('ended_at', 'is', null)
                .order('started_at', { ascending: false });
            
            const uniqueDates = [...new Set(allSessions?.map(s => new Date(s.started_at).toDateString()) || [])];
            let streak = 0;
            const checkDate = new Date();
            for (const dateStr of uniqueDates) {
                if (new Date(dateStr).toDateString() === checkDate.toDateString()) {
                    streak++;
                    checkDate.setDate(checkDate.getDate() - 1);
                } else {
                    break;
                }
            }

            setStats(prev => ({ ...prev, totalBooks: booksCount || 0, streak, minsToday, pagesWeek }));
        } catch (e) { console.error('Error fetching dashboard stats', e); }
    };

    return (
        <div className="pb-12 max-w-7xl mx-auto">
            <div className="mb-8">
                <h1 className="font-bold text-3xl tracking-tight" style={{ color: 'var(--text-primary)' }}>Dashboard</h1>
                <p className="text-sm mt-1" style={{ color: 'var(--text-secondary)' }}>Your reading analytics and insights</p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6 mb-8">
                <StatCard title="Total Books" value={stats.totalBooks} icon={BookOpen} colorVariant="blue" color="bg-blue-100 text-blue-600" />
                <StatCard title="Reading Streak" value={`${stats.streak} Days`} icon={Zap} colorVariant="yellow" color="bg-yellow-100 text-yellow-600" />
                <StatCard title="Minutes Today" value={stats.minsToday} icon={Clock} colorVariant="green" color="bg-green-100 text-green-600" />
                <StatCard title="Pages This Week" value={stats.pagesWeek} icon={Target} colorVariant="purple" color="bg-purple-100 text-purple-600" />
            </div>
            
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="rounded-2xl p-6 lg:col-span-2 border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                    <h3 className="font-semibold text-base mb-5" style={{ color: 'var(--text-primary)' }}>Daily Reading Time (mins)</h3>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <BarChart data={dailyData} margin={{ top: 0, right: 0, left: -20, bottom: 0 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff10" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <Tooltip cursor={{ fill: 'transparent' }} contentStyle={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '12px', color: 'var(--text-primary)', fontSize: '12px' }} />
                                <Bar dataKey="mins" fill="#2E86C1" radius={[4, 4, 0, 0]} maxBarSize={40} />
                            </BarChart>
                        </ResponsiveContainer>
                    </div>
                </div>
                
                <div className="rounded-2xl p-6 border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                    <h3 className="font-semibold text-base mb-5" style={{ color: 'var(--text-primary)' }}>Top Genres</h3>
                    <div className="h-[200px] w-full mt-4">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={genreData} cx="50%" cy="50%" innerRadius={60} outerRadius={80} paddingAngle={2} dataKey="value">
                                    {genreData.map((_, index) => (<Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />))}
                                </Pie>
                                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '12px', color: 'var(--text-primary)', fontSize: '12px' }} />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                    <div className="mt-4 flex flex-wrap justify-center gap-2">
                        {genreData.map((entry, index) => (
                            <div key={entry.name} className="flex items-center text-xs" style={{ color: 'var(--text-secondary)' }}>
                                <div className="w-3 h-3 rounded-full mr-1.5" style={{ backgroundColor: COLORS[index % COLORS.length] }}></div>
                                {entry.name}
                            </div>
                        ))}
                    </div>
                </div>
                
                <div className="rounded-2xl p-6 lg:col-span-3 border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                    <div className="flex justify-between items-center mb-6">
                        <h3 className="font-semibold text-base" style={{ color: 'var(--text-primary)' }}>Monthly Reading Trend (Pages)</h3>
                        <span className="bg-blue-500/10 text-blue-400 border border-blue-500/20 rounded-full px-3 py-1 text-xs font-semibold">Free Tier</span>
                    </div>
                    <div className="h-[250px] w-full">
                        <ResponsiveContainer width="100%" height="100%">
                            <LineChart data={monthlyData} margin={{ top: 5, right: 10, left: -20, bottom: 5 }}>
                                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#ffffff10" />
                                <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} dy={10} />
                                <YAxis axisLine={false} tickLine={false} tick={{ fill: '#64748b', fontSize: 12 }} />
                                <Tooltip contentStyle={{ backgroundColor: 'var(--bg-surface)', border: '1px solid var(--border-color)', borderRadius: '12px', color: 'var(--text-primary)', fontSize: '12px' }} />
                                <Line type="monotone" dataKey="pages" stroke="#2E86C1" strokeWidth={3} dot={{ r: 4, fill: '#2E86C1', strokeWidth: 0 }} activeDot={{ r: 6, fill: '#60a5fa' }} />
                            </LineChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>
        </div>
    );
}

function StatCard({ title, value, icon: Icon, colorVariant, color }: any) {
    let iconColors = 'bg-blue-500/10 text-blue-400';
    if (colorVariant === 'blue' || color === 'bg-blue-100 text-blue-600') iconColors = 'bg-blue-500/10 text-blue-400';
    else if (colorVariant === 'yellow' || color === 'bg-yellow-100 text-yellow-600') iconColors = 'bg-yellow-500/10 text-yellow-400';
    else if (colorVariant === 'green' || color === 'bg-green-100 text-green-600') iconColors = 'bg-green-500/10 text-green-400';
    else if (colorVariant === 'purple' || color === 'bg-purple-100 text-purple-600') iconColors = 'bg-purple-500/10 text-purple-400';

    return (
        <div className="rounded-2xl p-6 border transition-all duration-200 flex items-center hover:opacity-90" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <div className={`w-12 h-12 rounded-xl flex items-center justify-center mr-4 shrink-0 ${iconColors}`}>
                <Icon className="w-6 h-6" />
            </div>
            <div>
                <h4 className="text-sm font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>{title}</h4>
                <p className="text-2xl font-bold leading-none" style={{ color: 'var(--text-primary)' }}>{value}</p>
            </div>
        </div>
    );
}
