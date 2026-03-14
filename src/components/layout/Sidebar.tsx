import { Link, useLocation } from 'react-router-dom';
import { BookOpen, Settings as SettingsIcon, LayoutDashboard, Bookmark } from 'lucide-react';

export default function Sidebar() {
    const location = useLocation();

    const links = [
        { to: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { to: '/library', icon: BookOpen, label: 'Library' },
        { to: '/annotations', icon: Bookmark, label: 'Annotations' },
        { to: '/settings', icon: SettingsIcon, label: 'Settings' },
    ];

    return (
        <div className="w-64 h-screen border-r flex flex-col pt-4 pb-6 hidden md:flex sticky top-0" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>
            <div className="px-6 mb-6 pb-6 border-b flex items-center space-x-2" style={{ borderColor: 'var(--border-color)' }}>
                <div className="bg-blue-500/10 p-2 rounded-xl">
                    <BookOpen className="w-8 h-8 text-[#2E86C1]" />
                </div>
                <div className="flex items-end">
                    <span className="text-2xl font-bold tracking-tight" style={{ color: 'var(--text-primary)' }}>BokZone</span>
                    <span className="inline-block w-1.5 h-1.5 rounded-full bg-blue-400 mb-2 ml-1"></span>
                </div>
            </div>

            <nav className="flex-1 px-4 space-y-2">
                {links.map((link) => {
                    const Icon = link.icon;
                    const isActive = location.pathname.startsWith(link.to);
                    return (
                        <Link
                            key={link.to}
                            to={link.to}
                            className={`flex items-center space-x-3 px-4 py-3 transition-all duration-200 ${isActive
                                ? 'bg-blue-500/15 text-blue-400 border-l-2 border-blue-500 rounded-r-xl rounded-l-none pl-[14px]'
                                : 'hover:bg-white/5 hover:text-white rounded-xl'
                                }`}
                            style={!isActive ? { color: 'var(--text-secondary)' } : {}}
                        >
                            <Icon className={`w-5 h-5 ${!isActive ? 'opacity-80' : ''}`} />
                            <span className="font-medium">{link.label}</span>
                        </Link>
                    );
                })}
            </nav>

            <div className="mx-4 border-t mt-4 mb-4" style={{ borderColor: 'var(--border-color)' }} />

            <div className="px-4 mt-auto">
                <div className="p-4 rounded-2xl flex items-center space-x-3 border" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                    <div className="w-10 h-10 rounded-full bg-gray-400 overflow-hidden ring-2 ring-white/10">
                        {/* Avatar placeholder */}
                        <div className="w-full h-full flex items-center justify-center text-sm font-bold bg-[#2E86C1]">BZ</div>
                    </div>
                    <div>
                        <p className="text-sm font-medium leading-tight" style={{ color: 'var(--text-primary)' }}>Student</p>
                        <p className="text-xs rounded-full px-2 py-0.5 mt-1 inline-block font-semibold" style={{ backgroundColor: 'var(--bg-app)', color: 'var(--text-secondary)' }}>Free Plan</p>
                    </div>
                </div>
            </div>
        </div>
    );
}
