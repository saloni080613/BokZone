import { Link } from 'react-router-dom';
import { BookOpen, Layers, Search, BarChart3, Edit3, Monitor, CheckCircle2 } from 'lucide-react';

export default function Landing() {
    return (
        <div className="min-h-screen bg-[#0A0F1E] font-sans relative overflow-x-hidden">
            {/* Decorative Orbs */}
            <div className="absolute top-[-200px] left-[-200px] w-[600px] h-[600px] rounded-full bg-blue-600/10 blur-[120px] pointer-events-none overflow-hidden" />
            <div className="absolute top-[400px] right-[-200px] w-[500px] h-[500px] rounded-full bg-purple-600/8 blur-[120px] pointer-events-none overflow-hidden" />

            <nav className="sticky top-0 z-50 bg-[#0A0F1E]/80 backdrop-blur-md border-b border-white/8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="flex justify-between h-16 items-center">
                        <div className="flex items-center space-x-2">
                            <BookOpen className="w-8 h-8 text-blue-400" />
                            <span className="text-xl font-bold text-white">BokZone</span>
                        </div>
                        <div className="flex items-center space-x-4">
                            <Link to="/auth/login" className="text-sm text-slate-400 hover:text-white transition-colors">
                                Sign In
                            </Link>
                            <Link to="/auth/signup" className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all hover:shadow-lg hover:shadow-blue-500/25">
                                Get Started
                            </Link>
                        </div>
                    </div>
                </div>
            </nav>

            <section className="pt-32 pb-28 px-4 sm:px-6 lg:px-8 text-center max-w-5xl mx-auto relative">
                <div className="inline-flex items-center bg-blue-500/10 border border-blue-500/20 text-blue-400 text-xs font-semibold px-4 py-1.5 rounded-full mb-6 tracking-wide">
                    ✦ Built for students
                </div>
                <h1 className="text-5xl md:text-7xl font-extrabold text-white tracking-tight leading-tight mb-6">
                    Your entire reading life, <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">in one place.</span>
                </h1>
                <p className="text-lg md:text-xl text-slate-400 mb-10 max-w-2xl mx-auto">
                    BokZone consolidates reading, annotation, and analytics into a single distraction-free platform for students. Say goodbye to scattered notes across multiple apps.
                </p>
                <Link to="/auth/signup" className="inline-flex items-center justify-center bg-blue-600 hover:bg-blue-500 text-white px-10 py-4 rounded-2xl text-lg font-bold transition-all transform hover:scale-105 shadow-lg hover:shadow-2xl hover:shadow-blue-500/30">
                    Start Free
                </Link>
                <p className="mt-5 text-slate-600 text-sm">No credit card required · Free forever</p>
            </section>

            <section className="py-24 bg-transparent border-y border-white/5 border-transparent">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    <div className="text-center mb-16">
                        <h2 className="text-3xl font-bold text-white">The problem with modern reading</h2>
                        <p className="text-base text-slate-500 mt-2">Why we built BokZone</p>
                    </div>
                    <div className="grid md:grid-cols-3 gap-8 max-w-4xl mx-auto">
                        <div className="bg-white/4 border border-white/8 rounded-2xl p-8 text-left hover:border-white/15 hover:bg-white/6 transition-all duration-300">
                            <div className="bg-red-500/10 text-red-400 rounded-xl p-3 w-fit mb-5">
                                <Layers className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-2">Fragmented Apps</h3>
                            <p className="text-sm text-slate-400 leading-relaxed">Jumping between Kindle, Apple Books, and PDF readers just to find your content.</p>
                        </div>
                        <div className="bg-white/4 border border-white/8 rounded-2xl p-8 text-left hover:border-white/15 hover:bg-white/6 transition-all duration-300">
                            <div className="bg-yellow-500/10 text-yellow-400 rounded-xl p-3 w-fit mb-5">
                                <Search className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-2">Lost Notes</h3>
                            <p className="text-sm text-slate-400 leading-relaxed">Highlights and annotations are scattered or locked inside proprietary ecosystems.</p>
                        </div>
                        <div className="bg-white/4 border border-white/8 rounded-2xl p-8 text-left hover:border-white/15 hover:bg-white/6 transition-all duration-300">
                            <div className="bg-orange-500/10 text-orange-400 rounded-xl p-3 w-fit mb-5">
                                <BarChart3 className="w-6 h-6" />
                            </div>
                            <h3 className="text-lg font-semibold text-white mb-2">No Analytics</h3>
                            <p className="text-sm text-slate-400 leading-relaxed">Zero insight into your reading habits, streaks, or progress over time.</p>
                        </div>
                    </div>
                </div>
            </section>

            <section className="py-24 bg-transparent max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="text-center mb-16">
                    <h2 className="text-3xl font-bold text-white mb-4">Everything you need to study better</h2>
                    <p className="text-slate-400 max-w-2xl mx-auto">A full suite of tools designed specifically for students and avid readers.</p>
                </div>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-8">
                    <FeatureCard icon={BookOpen} title="Unified Library" desc="Upload PDFs and EPUBs in one place. Organize with custom shelves and tags." />
                    <FeatureCard icon={Edit3} title="Smart Annotations" desc="Highlight in 4 colors, add sticky notes, and search through all your highlights instantly." />
                    <FeatureCard icon={BarChart3} title="Analytics Dashboard" desc="Track reading streaks, daily minutes, and set custom reading goals." />
                    <FeatureCard icon={Monitor} title="Cross-Platform" desc="Read seamlessly across your laptop, tablet, and smartphone." />
                    <FeatureCard icon={Layers} title="Custom Themes" desc="Switch between Light, Dark, and Sepia modes for eye comfort." />
                    <FeatureCard icon={Search} title="Deep Search" desc="Find exact quotes, vocabulary words, and specific pages in seconds." />
                </div>
            </section>

            <section className="py-24 bg-transparent text-white">
                <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                    <h2 className="text-3xl font-bold mb-4 text-center text-white">Simple, transparent pricing</h2>
                    <p className="text-slate-400 text-center mb-16">Choose the plan that's right for you</p>
                    
                    <div className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto">
                        <div className="bg-white/4 border border-white/10 rounded-2xl p-8 text-left relative">
                            <h3 className="text-2xl font-bold text-white mb-2">Free</h3>
                            <p className="text-slate-400 mb-6">Perfect for casual readers</p>
                            <div className="text-4xl font-bold text-white mb-8">₹0<span className="text-lg text-slate-500 font-normal">/month</span></div>
                            <ul className="space-y-4 mb-8">
                                <li className="flex items-center text-slate-300"><CheckCircle2 className="w-5 h-5 mr-3 text-green-400" /> Up to 10 books</li>
                                <li className="flex items-center text-slate-300"><CheckCircle2 className="w-5 h-5 mr-3 text-green-400" /> Basic annotations</li>
                                <li className="flex items-center text-slate-300"><CheckCircle2 className="w-5 h-5 mr-3 text-green-400" /> 7-day analytics</li>
                                <li className="flex items-center text-slate-300"><CheckCircle2 className="w-5 h-5 mr-3 text-green-400" /> Light/Dark/Sepia themes</li>
                            </ul>
                            <Link to="/auth/signup" className="block w-full py-3 px-4 bg-white/5 hover:bg-white/10 text-white text-center rounded-xl font-semibold transition-all border border-white/15">
                                Get Started
                            </Link>
                        </div>
                        <div className="bg-[#0D1829] border-2 border-blue-500/60 rounded-2xl p-8 shadow-2xl shadow-blue-500/15 text-left relative transform md:-translate-y-4">
                            <div className="absolute top-0 right-8 transform -translate-y-1/2">
                                <span className="bg-blue-600 text-white text-xs font-bold uppercase tracking-wider py-1 px-3 rounded-full">Most Popular</span>
                            </div>
                            <h3 className="text-2xl font-bold text-white mb-2">Pro</h3>
                            <p className="text-slate-400 mb-6">For serious students</p>
                            <div className="text-4xl font-bold text-white mb-8">₹149<span className="text-lg text-slate-400 font-normal">/month</span></div>
                            <ul className="space-y-4 mb-8">
                                <li className="flex items-center text-slate-200"><CheckCircle2 className="w-5 h-5 mr-3 text-green-400" /> Unlimited books</li>
                                <li className="flex items-center text-slate-200"><CheckCircle2 className="w-5 h-5 mr-3 text-green-400" /> Advanced exports (Markdown)</li>
                                <li className="flex items-center text-slate-200"><CheckCircle2 className="w-5 h-5 mr-3 text-green-400" /> Unlimited analytics history</li>
                                <li className="flex items-center text-slate-200"><CheckCircle2 className="w-5 h-5 mr-3 text-green-400" /> Custom theme colors</li>
                            </ul>
                            <Link to="/auth/signup" className="block w-full py-3 px-4 bg-blue-600 hover:bg-blue-500 text-white text-center rounded-xl font-bold transition-all shadow-lg hover:shadow-lg hover:shadow-blue-500/25">
                                Upgrade to Pro
                            </Link>
                        </div>
                    </div>
                </div>
            </section>

            <footer className="bg-[#0D1117] border-t border-white/8 py-12">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row justify-between items-center">
                    <div className="flex items-center space-x-2 mb-4 md:mb-0">
                        <BookOpen className="w-6 h-6 text-blue-400" />
                        <span className="text-xl font-bold text-white">BokZone</span>
                    </div>
                    <div className="text-slate-500 text-sm flex flex-col md:flex-row md:items-center md:space-x-6 text-center">
                        <span>APSIT — Dept of Information Technology</span>
                        <span className="hidden md:inline">•</span>
                        <span>&copy; {new Date().getFullYear()} BokZone. All rights reserved.</span>
                    </div>
                </div>
            </footer>
        </div>
    );
}

function FeatureCard({ icon: Icon, title, desc }: any) {
    return (
        <div className="bg-white/4 border border-white/8 rounded-2xl p-7 hover:border-blue-500/25 hover:bg-white/6 hover:shadow-xl hover:shadow-blue-500/8 transition-all duration-300 group cursor-default">
            <div className="bg-blue-500/10 text-blue-400 rounded-xl p-3 w-fit mb-5 group-hover:bg-blue-500/15 transition-colors">
                <Icon className="w-6 h-6" />
            </div>
            <h3 className="text-lg font-semibold text-white mb-2">{title}</h3>
            <p className="text-sm text-slate-400 leading-relaxed">{desc}</p>
        </div>
    );
}
