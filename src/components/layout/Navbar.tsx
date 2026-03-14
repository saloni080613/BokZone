import { Search, Bell, Menu, User } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useNavigate } from 'react-router-dom';

export default function Navbar() {
    const navigate = useNavigate();

    const handleLogout = async () => {
        await supabase.auth.signOut();
        navigate('/auth/login');
    };

    return (
        <header className="h-16 backdrop-blur-md border-b flex items-center justify-between px-4 lg:px-8 sticky top-0 z-10 transition-colors" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}>
            <div className="flex items-center">
                <button className="md:hidden p-2 hover:text-white hover:bg-white/5 rounded-lg mr-2 transition-all" style={{ color: 'var(--text-secondary)' }}>
                    <Menu className="w-6 h-6" />
                </button>

                <div className="hidden sm:flex relative max-w-md w-full ml-4">
                    <Search className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2" style={{ color: 'var(--text-secondary)' }} />
                    <input
                        type="text"
                        placeholder="Search books, authors, annotations..."
                        className="w-full border rounded-xl py-2 pl-10 pr-4 text-sm focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 outline-none transition-all duration-200"
                        style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                    />
                </div>
            </div>

            <div className="flex items-center space-x-3 sm:space-x-6">
                <button className="relative p-2 hover:text-white hover:bg-white/5 rounded-lg transition-all" style={{ color: 'var(--text-secondary)' }}>
                    <Bell className="w-5 h-5" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2" style={{ borderColor: 'var(--bg-surface)' }}></span>
                </button>

                <div className="relative group">
                    <button className="flex items-center space-x-2 focus:outline-none">
                        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-[#1A3C5E] to-[#2E86C1] flex items-center justify-center text-white p-1 ring-2 ring-white/10 hover:ring-blue-500/50 transition">
                            <User className="w-full h-full" />
                        </div>
                    </button>

                    <div className="absolute right-0 mt-3 w-48 border rounded-xl shadow-2xl shadow-black/50 py-2 hidden group-hover:block transition-all z-50" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}>
                        <a href="/settings" className="block px-4 py-2 text-sm hover:text-white hover:bg-white/5 rounded-lg mx-1 transition-all" style={{ color: 'var(--text-secondary)' }}>Settings</a>
                        <div className="border-t my-1" style={{ borderColor: 'var(--border-color)' }} />
                        <button onClick={handleLogout} className="block w-[calc(100%-8px)] text-left px-4 py-2 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-lg mx-1 transition-all">Sign out</button>
                    </div>
                </div>
            </div>
        </header>
    );
}
