import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Navbar from './Navbar';

export default function AppLayout() {
    return (
        <div 
            className="flex h-screen overflow-hidden font-sans transition-colors duration-300"
            style={{ backgroundColor: 'var(--bg-app)' }}
        >
            <Sidebar />
            <div className="flex-1 flex flex-col overflow-hidden">
                <Navbar />
                <main 
                    className="flex-1 overflow-x-hidden overflow-y-auto p-4 lg:p-8 transition-colors duration-300 scrollbar-thin scrollbar-track-transparent scrollbar-thumb-white/10"
                    style={{ backgroundColor: 'var(--bg-app)' }}
                >
                    <Outlet />
                </main>
            </div>
        </div>
    );
}
