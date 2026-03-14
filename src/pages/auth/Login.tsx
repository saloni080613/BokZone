import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useNavigate, Link } from 'react-router-dom';
import { BookOpen } from 'lucide-react';

export default function Login() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const { error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) {
            setError(error.message);
        } else {
            navigate('/library');
        }
        setLoading(false);
    };

    const handleGoogleLogin = async () => {
        supabase.auth.signInWithOAuth({ 
            provider: 'google',
            options: {
                redirectTo: `${window.location.origin}/library`
            }
        });
    };

    return (
        <div className="min-h-screen bg-[#0A0F1E] flex relative overflow-hidden">
            <div className="absolute top-1/2 left-1/4 w-96 h-96 bg-blue-600/10 blur-[100px] rounded-full pointer-events-none" />
            
            <div className="hidden lg:flex flex-col justify-center px-16 w-1/2 bg-[#0D1117] border-r border-white/8 z-10">
                <div className="flex flex-col items-start w-full max-w-lg mx-auto">
                    <div className="flex items-center space-x-2">
                        <BookOpen className="w-8 h-8 text-blue-400" />
                        <span className="text-white font-bold text-2xl">BokZone</span>
                    </div>
                    
                    <h1 className="text-white font-bold text-4xl mt-12 mb-4">Read smarter. Learn faster.</h1>
                    <p className="text-slate-400 text-base mb-10">Sign in to access your entire library</p>
                    
                    <div className="flex flex-col space-y-4">
                        <div className="flex items-center space-x-3 mb-4">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 flex-shrink-0">✓</div>
                            <span className="text-slate-300 text-sm">All your books in one place</span>
                        </div>
                        <div className="flex items-center space-x-3 mb-4">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 flex-shrink-0">✓</div>
                            <span className="text-slate-300 text-sm">Highlights that never get lost</span>
                        </div>
                        <div className="flex items-center space-x-3 mb-4">
                            <div className="w-8 h-8 rounded-lg bg-blue-500/10 flex items-center justify-center text-blue-400 flex-shrink-0">✓</div>
                            <span className="text-slate-300 text-sm">Track your reading progress</span>
                        </div>
                    </div>
                    
                    <div className="mt-16 relative">
                        {/* Decorative book stack illustration */}
                        <div className="w-32 h-6 rounded bg-gradient-to-r from-blue-500/20 to-purple-500/20 border border-white/10 rotate-[-4deg] mb-[-4px] relative z-20"></div>
                        <div className="w-36 h-8 rounded bg-gradient-to-r from-blue-600/30 to-blue-400/30 border border-white/10 rotate-[2deg] mb-[-6px] relative z-10"></div>
                        <div className="w-40 h-10 rounded bg-gradient-to-r from-slate-700/50 to-slate-600/50 border border-white/10"></div>
                    </div>
                </div>
            </div>

            <div className="flex-1 flex items-center justify-center p-8 z-10">
                <div className="w-full max-w-md bg-[#0D1117] border border-white/8 rounded-2xl p-8 shadow-2xl">
                    <h2 className="text-white font-bold text-2xl mb-1">Welcome back</h2>
                    <p className="text-slate-400 text-sm mb-8">Sign in to BokZone</p>

                    {error && <div className="bg-red-500/10 border border-red-500/20 text-red-400 rounded-xl p-3 text-sm mb-4">{error}</div>}

                    <form onSubmit={handleLogin} className="space-y-4">
                        <div>
                            <label className="block text-slate-400 text-sm font-medium mb-1.5">Email</label>
                            <input
                                type="email"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/20 outline-none transition-all text-sm"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                            />
                        </div>
                        <div>
                            <div className="flex justify-between items-center mb-1.5">
                                <label className="block text-slate-400 text-sm font-medium">Password</label>
                                <a href="#" className="text-blue-400 hover:text-blue-300 text-xs transition-colors">Forgot password?</a>
                            </div>
                            <input
                                type="password"
                                required
                                className="w-full bg-white/5 border border-white/10 rounded-xl px-4 py-3 text-white placeholder:text-slate-600 focus:border-blue-500/60 focus:ring-1 focus:ring-blue-500/20 outline-none transition-all text-sm"
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                            />
                        </div>
                        <button
                            type="submit"
                            disabled={loading}
                            className="w-full bg-blue-600 hover:bg-blue-500 text-white font-semibold py-3 rounded-xl transition-all hover:shadow-lg hover:shadow-blue-500/25 disabled:opacity-50 disabled:cursor-not-allowed mt-2"
                        >
                            {loading ? 'Signing in...' : 'Sign In'}
                        </button>
                    </form>

                    <div className="mt-6 flex items-center justify-center space-x-2">
                        <div className="h-px bg-white/8 w-full"></div>
                        <span className="text-slate-500 text-xs">or</span>
                        <div className="h-px bg-white/8 w-full"></div>
                    </div>

                    <button
                        onClick={handleGoogleLogin}
                        className="mt-6 w-full flex items-center justify-center space-x-3 bg-white/5 border border-white/10 hover:bg-white/8 text-slate-300 hover:text-white py-3 rounded-xl transition-all duration-200"
                    >
                        <svg className="w-5 h-5" viewBox="0 0 24 24">
                            <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                            <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                            <path fill="#FBBC05" d="M5.84 14.1c-.22-.66-.35-1.36-.35-2.1s.13-1.44.35-2.1V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.66-2.84z" />
                            <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z" />
                        </svg>
                        <span className="font-medium text-sm">Continue with Google</span>
                    </button>

                    <p className="mt-8 text-center text-sm text-slate-500">
                        Don't have an account?{' '}
                        <Link to="/auth/signup" className="text-blue-400 hover:text-blue-300 font-medium transition-colors">Sign up</Link>
                    </p>
                </div>
            </div>
        </div>
    );
}
