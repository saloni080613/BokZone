import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { useNavigate } from 'react-router-dom';
import { User, Layers, CreditCard, LogOut, Loader2, Moon, Sun, Monitor } from 'lucide-react';
import { useTheme } from '@/components/theme/ThemeProvider';

export default function Settings() {
    const navigate = useNavigate();
    const { theme, setTheme } = useTheme();
    const [activeTab, setActiveTab] = useState<'profile' | 'preferences' | 'account'>('profile');
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [profile, setProfile] = useState({
        username: '', email: '', plan: 'free',
        plan_expires_at: null as string | null, avatar_url: ''
    });

    useEffect(() => { fetchProfile(); }, []);

    const fetchProfile = async () => {
        setLoading(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;
            const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
            if (data) { setProfile({ username: data.username || '', email: user.email || '', plan: data.plan || 'free', plan_expires_at: data.plan_expires_at, avatar_url: data.avatar_url || '' }); }
        } catch (e) { console.error(e); } finally { setLoading(false); }
    };

    const handleSaveProfile = async () => {
        setSaving(true);
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) return;
            await supabase.from('profiles').update({ username: profile.username }).eq('id', user.id);
            alert('Profile updated successfully!');
        } catch (e) { console.error(e); alert('Failed to update profile'); } finally { setSaving(false); }
    };

    const handleSignOut = async () => {
        await supabase.auth.signOut();
        navigate('/auth/login');
    };

    return (
        <div className="max-w-4xl mx-auto h-full flex flex-col md:flex-row gap-8">
            <div className="w-full md:w-64 shrink-0">
                <h1 className="font-bold text-2xl mb-6" style={{ color: 'var(--text-primary)' }}>Settings</h1>
                <nav className="space-y-1">
                    <button onClick={() => setActiveTab('profile')} className={`w-full flex items-center ${activeTab === 'profile' ? 'bg-blue-500/15 text-blue-400 border-l-2 border-blue-500 rounded-r-xl rounded-l-none pl-[14px] py-3' : 'hover:bg-black/5 hover:text-blue-500 rounded-xl px-4 py-3 transition-all duration-200'}`} style={activeTab !== 'profile' ? { color: 'var(--text-secondary)' } : {}}>
                        <User className={`w-5 h-5 mr-3 shrink-0 ${activeTab !== 'profile' ? 'opacity-70' : ''}`} /> Edit Profile
                    </button>
                    <button onClick={() => setActiveTab('preferences')} className={`w-full flex items-center ${activeTab === 'preferences' ? 'bg-blue-500/15 text-blue-400 border-l-2 border-blue-500 rounded-r-xl rounded-l-none pl-[14px] py-3' : 'hover:bg-black/5 hover:text-blue-500 rounded-xl px-4 py-3 transition-all duration-200'}`} style={activeTab !== 'preferences' ? { color: 'var(--text-secondary)' } : {}}>
                        <Layers className={`w-5 h-5 mr-3 shrink-0 ${activeTab !== 'preferences' ? 'opacity-70' : ''}`} /> Preferences
                    </button>
                    <button onClick={() => setActiveTab('account')} className={`w-full flex items-center ${activeTab === 'account' ? 'bg-blue-500/15 text-blue-400 border-l-2 border-blue-500 rounded-r-xl rounded-l-none pl-[14px] py-3' : 'hover:bg-black/5 hover:text-blue-500 rounded-xl px-4 py-3 transition-all duration-200'}`} style={activeTab !== 'account' ? { color: 'var(--text-secondary)' } : {}}>
                        <CreditCard className={`w-5 h-5 mr-3 shrink-0 ${activeTab !== 'account' ? 'opacity-70' : ''}`} /> Account & Plan
                    </button>
                </nav>
            </div>
            
            <div className="hidden md:block w-px shrink-0" style={{ backgroundColor: 'var(--border-color)' }}></div>
            
            <div className="flex-1 border rounded-2xl p-6 md:p-8 min-h-[500px]" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                {loading ? (
                    <div className="w-full h-full flex items-center justify-center"><Loader2 className="w-8 h-8 animate-spin text-blue-400" /></div>
                ) : (
                    <>
                        {activeTab === 'profile' && (
                            <div className="animate-in fade-in space-y-8">
                                <div>
                                    <h2 className="font-semibold text-lg mb-1" style={{ color: 'var(--text-primary)' }}>Profile Information</h2>
                                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Update your account's public-facing details.</p>
                                </div>
                                <div className="flex items-center space-x-6">
                                    <div className="w-24 h-24 bg-gradient-to-tr from-[#1A3C5E] to-[#2E86C1] rounded-full flex items-center justify-center text-white text-3xl font-bold uppercase shadow-lg ring-4 ring-white/8">
                                        {profile.username ? profile.username[0] : profile.email[0]}
                                    </div>
                                    <div>
                                        <button className="border hover:opacity-80 text-sm rounded-xl px-4 py-2 transition-all" style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>Change Avatar</button>
                                        <p className="text-xs mt-1.5" style={{ color: 'var(--text-caption)' }}>JPG, GIF or PNG. 1MB max.</p>
                                    </div>
                                </div>
                                <div className="space-y-4 max-w-md">
                                    <div>
                                        <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Username</label>
                                        <input type="text" value={profile.username} onChange={(e) => setProfile({ ...profile, username: e.target.value })} className="w-full border rounded-xl p-3 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 outline-none transition-all" style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }} />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Email Address (Read Only)</label>
                                        <input type="text" value={profile.email} readOnly className="w-full border rounded-xl p-3 cursor-not-allowed outline-none" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)', color: 'var(--text-caption)' }} />
                                    </div>
                                </div>
                                <div className="pt-4 border-t mt-8" style={{ borderColor: 'var(--border-color)' }}>
                                    <button onClick={handleSaveProfile} disabled={saving} className="bg-blue-600 hover:bg-blue-500 disabled:opacity-50 text-white px-6 py-2.5 rounded-xl font-semibold transition-all hover:shadow-lg hover:shadow-blue-500/25 flex items-center gap-2 mt-4">
                                        {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> Saving...</> : 'Save Changes'}
                                    </button>
                                </div>
                            </div>
                        )}
                        {activeTab === 'preferences' && (
                            <div className="animate-in fade-in space-y-8">
                                <div>
                                    <h2 className="font-semibold text-lg mb-1" style={{ color: 'var(--text-primary)' }}>App Preferences</h2>
                                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Customize how BokZone looks globally.</p>
                                </div>
                                <div>
                                    <label className="block font-semibold text-sm mb-4" style={{ color: 'var(--text-primary)' }}>Theme Settings</label>
                                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                        <button onClick={() => setTheme('light')} className={`flex flex-col items-center justify-center space-y-2 transition-all ${theme === 'light' ? 'border-2 border-blue-500 bg-blue-500/10 rounded-xl p-5' : 'border hover:bg-black/5 rounded-xl p-5 transition-all'}`} style={theme !== 'light' ? { borderColor: 'var(--border-color)' } : {}}>
                                            <Sun className={`w-6 h-6 ${theme === 'light' ? 'text-yellow-400' : 'text-slate-500'}`} />
                                            <span className={`${theme === 'light' ? 'font-medium text-sm' : 'text-sm'}`} style={theme === 'light' ? { color: 'var(--text-primary)' } : { color: 'var(--text-secondary)' }}>Light Mode</span>
                                        </button>
                                        <button onClick={() => setTheme('dark')} className={`flex flex-col items-center justify-center space-y-2 transition-all ${theme === 'dark' ? 'border-2 border-blue-500 bg-blue-500/10 rounded-xl p-5' : 'border hover:bg-black/5 rounded-xl p-5 transition-all'}`} style={theme !== 'dark' ? { borderColor: 'var(--border-color)' } : {}}>
                                            <Moon className={`w-6 h-6 ${theme === 'dark' ? 'text-blue-400' : 'text-slate-500'}`} />
                                            <span className={`${theme === 'dark' ? 'font-medium text-sm' : 'text-sm'}`} style={theme === 'dark' ? { color: 'var(--text-primary)' } : { color: 'var(--text-secondary)' }}>Dark Mode</span>
                                        </button>
                                        <button onClick={() => setTheme('sepia')} className={`flex flex-col items-center justify-center space-y-2 transition-all ${theme === 'sepia' ? 'border-2 border-blue-500 bg-blue-500/10 rounded-xl p-5' : 'border hover:bg-black/5 rounded-xl p-5 transition-all'}`} style={theme !== 'sepia' ? { borderColor: 'var(--border-color)' } : {}}>
                                            <Monitor className={`w-6 h-6 ${theme === 'sepia' ? 'text-amber-500' : 'text-slate-500'}`} />
                                            <span className={`${theme === 'sepia' ? 'font-medium text-sm' : 'text-sm'}`} style={theme === 'sepia' ? { color: 'var(--text-primary)' } : { color: 'var(--text-secondary)' }}>Sepia Mode</span>
                                        </button>
                                    </div>
                                    <p className="text-xs mt-4" style={{ color: 'var(--text-caption)' }}>Note: the Reader view has independent settings for finer reading control.</p>
                                </div>
                            </div>
                        )}
                        {activeTab === 'account' && (
                            <div className="animate-in fade-in space-y-8">
                                <div>
                                    <h2 className="font-semibold text-lg mb-1" style={{ color: 'var(--text-primary)' }}>Account & Plan</h2>
                                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Manage your subscription and access level.</p>
                                </div>
                                <div className="border rounded-2xl p-6" style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)' }}>
                                    <div className="flex items-center justify-between mb-6">
                                        <div>
                                            <h3 className="text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Current Plan</h3>
                                            <div className="flex items-center">
                                                <span className="text-3xl font-bold capitalize" style={{ color: 'var(--text-primary)' }}>{profile.plan}</span>
                                                {profile.plan === 'pro' && <span className="ml-3 bg-green-500/10 text-green-400 border border-green-500/20 rounded-full text-xs px-2 py-0.5 font-semibold">Active</span>}
                                            </div>
                                        </div>
                                        {profile.plan === 'pro' && (
                                            <div className="text-right">
                                                <h3 className="text-xs font-medium mb-1" style={{ color: 'var(--text-secondary)' }}>Expires</h3>
                                                <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{profile.plan_expires_at ? new Date(profile.plan_expires_at).toLocaleDateString() : 'Lifetime'}</p>
                                            </div>
                                        )}
                                    </div>
                                    {profile.plan === 'free' ? (
                                        <div className="pt-4 border-t" style={{ borderColor: 'var(--border-color)' }}>
                                            <p className="text-sm mb-4" style={{ color: 'var(--text-secondary)' }}>Upgrade to Pro to unlock unlimited books, advanced analytics, and custom exports.</p>
                                            <button onClick={() => navigate('/upgrade')} className="w-full sm:w-auto bg-blue-600 hover:bg-blue-500 text-white rounded-xl px-6 py-2.5 font-bold transition-all hover:shadow-lg hover:shadow-blue-500/25">View Pro Plans</button>
                                        </div>
                                    ) : (
                                        <div className="pt-4 border-t flex space-x-4" style={{ borderColor: 'var(--border-color)' }}>
                                            <button className="border hover:border-red-500/30 hover:text-red-400 rounded-xl text-sm px-6 py-2 transition-all" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>Cancel Subscription</button>
                                        </div>
                                    )}
                                </div>
                                <div className="pt-8 border-t" style={{ borderColor: 'var(--border-color)' }}>
                                    <h3 className="text-red-400 text-xs font-bold uppercase tracking-widest mb-3">Danger Zone</h3>
                                    <button onClick={handleSignOut} className="flex items-center gap-2 text-sm font-medium text-red-400 bg-red-500/8 hover:bg-red-500/15 border border-red-500/20 rounded-xl px-4 py-2.5 transition-all w-max">
                                        <LogOut className="w-4 h-4" /> Sign Out of BokZone
                                    </button>
                                </div>
                            </div>
                        )}
                    </>
                )}
            </div>
        </div>
    );
}
