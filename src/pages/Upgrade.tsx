import { useState } from 'react';
import { CheckCircle2, Star } from 'lucide-react';
import MockPaymentModal from '@/components/settings/MockPaymentModal';

export default function Upgrade() {
    const [selectedPlan, setSelectedPlan] = useState<{ name: string, price: string } | null>(null);
    return (
        <div className="max-w-6xl mx-auto pb-20 relative">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[600px] h-[300px] bg-blue-600/8 blur-[100px] rounded-full pointer-events-none"></div>
            
            <div className="text-center mb-12 py-10 relative z-10">
                <div className="inline-flex items-center gap-2 border text-xs font-semibold px-4 py-1.5 rounded-full mb-5 tracking-wide" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                    ⭐ Most loved by students
                </div>
                <h1 className="font-extrabold text-4xl md:text-5xl bg-gradient-to-r from-blue-500 to-blue-300 bg-clip-text text-transparent mb-4 tracking-tight">Unlock BokZone Pro</h1>
                <p className="text-lg max-w-2xl mx-auto" style={{ color: 'var(--text-secondary)' }}>Take your reading and studying to the next level with unlimited analytics, unlimited uploads, and advanced annotations.</p>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mb-16 relative z-10">
                <div className="border rounded-2xl p-8 hover:border-blue-500/30 hover:opacity-90 transition-all duration-300 flex flex-col items-center text-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                    <h3 className="font-bold text-xl mb-2" style={{ color: 'var(--text-primary)' }}>Monthly</h3>
                    <div className="text-blue-400 font-extrabold text-4xl mb-6">₹149<span className="text-sm font-normal" style={{ color: 'var(--text-secondary)' }}>/mo</span></div>
                    <p className="text-sm mb-8 flex-1" style={{ color: 'var(--text-secondary)' }}>Perfect for short-term intense study periods and exams.</p>
                    <button onClick={() => setSelectedPlan({ name: 'Pro Monthly', price: '₹149' })} className="w-full py-3 border hover:opacity-80 rounded-xl font-bold transition-all" style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>Choose Monthly</button>
                </div>
                
                <div className="bg-gradient-to-b from-[#0D2240] to-[#0A1929] border-2 border-blue-500/60 rounded-2xl p-8 shadow-2xl shadow-blue-500/15 flex flex-col items-center text-center transform md:-translate-y-4 relative">
                    <div className="absolute top-0 right-1/2 transform translate-x-1/2 -translate-y-1/2">
                        <span className="bg-gradient-to-r from-yellow-400 to-amber-400 text-yellow-900 text-xs font-bold uppercase tracking-wider py-1.5 px-4 rounded-full flex items-center shadow-md">
                            <Star className="w-3 h-3 mr-1 fill-current" /> Save 44%
                        </span>
                    </div>
                    <h3 className="text-white font-bold text-xl mb-2 pt-2">Annual</h3>
                    <div className="text-white font-extrabold text-5xl mb-6">₹999<span className="text-blue-300 text-lg font-normal">/yr</span></div>
                    <p className="text-blue-200/70 text-sm mb-8 flex-1">The best value for a full academic year of unlimited reading and notes.</p>
                    <button onClick={() => setSelectedPlan({ name: 'Pro Annual', price: '₹999' })} className="w-full py-4 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-xl shadow-blue-500/30 transition-all hover:scale-105">Choose Annual</button>
                </div>
                
                <div className="border rounded-2xl p-8 hover:border-blue-500/30 hover:opacity-90 transition-all duration-300 flex flex-col items-center text-center relative" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                    <div className="absolute top-4 left-4 bg-amber-500/10 text-amber-500 border border-amber-500/20 text-xs font-bold rounded-full px-2 py-0.5">Best Value</div>
                    <h3 className="font-bold text-xl mb-2" style={{ color: 'var(--text-primary)' }}>Lifetime</h3>
                    <div className="text-4xl font-extrabold text-amber-500 mb-6 mt-4">₹2,999</div>
                    <p className="text-sm mb-8 flex-1" style={{ color: 'var(--text-secondary)' }}>Pay once, own it forever. Never worry about subscriptions again.</p>
                    <button onClick={() => setSelectedPlan({ name: 'Pro Lifetime', price: '₹2,999' })} className="w-full py-3 border hover:opacity-80 rounded-xl font-bold transition-all" style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}>Get Lifetime</button>
                </div>
            </div>
            
            <div className="max-w-3xl mx-auto border rounded-2xl p-8 relative z-10" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                <h3 className="font-bold text-xl text-center mb-6" style={{ color: 'var(--text-primary)' }}>Compare Plans</h3>
                <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                        <thead>
                            <tr className="border-b text-sm font-semibold" style={{ borderColor: 'var(--border-color)', color: 'var(--text-secondary)' }}>
                                <th className="py-3 px-4 w-1/2">Feature</th>
                                <th className="py-3 px-4 text-center w-1/4">Free</th>
                                <th className="py-3 px-4 text-center w-1/4 text-blue-500">Pro</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y [&>tr]:border-[color:var(--border-color)]">
                            <Row title="Books Library" free="Up to 10 books" pro="Unlimited" />
                            <Row title="Basic Annotations" free={<Check />} pro={<Check />} />
                            <Row title="Analytics Dashboard" free="7-day history" pro="Unlimited history" />
                            <Row title="Themes" free="Standard (Light/Dark/Sepia)" pro="Custom colors" />
                            <Row title="Markdown Export" free="-" pro={<Check />} />
                        </tbody>
                    </table>
                </div>
            </div>
            <MockPaymentModal isOpen={!!selectedPlan} onClose={() => setSelectedPlan(null)} planName={selectedPlan?.name || ''} price={selectedPlan?.price || ''} />
        </div>
    );
}

function Row({ title, free, pro }: any) {
    return (
        <tr className="hover:opacity-80 transition-colors" style={{ backgroundColor: 'var(--bg-surface)' }}>
            <td className="py-4 px-4 text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{title}</td>
            <td className="py-4 px-4 text-sm text-center" style={{ color: 'var(--text-secondary)' }}>{free}</td>
            <td className="py-4 px-4 text-blue-500 text-sm font-medium text-center">{pro}</td>
        </tr>
    );
}

function Check() { return <CheckCircle2 className="w-5 h-5 text-green-400 mx-auto" />; }
