import { useState } from 'react';
import { CreditCard, Calendar, Lock, Loader2, CheckCircle2 } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import { useNavigate } from 'react-router-dom';

interface MockPaymentModalProps {
    isOpen: boolean;
    onClose: () => void;
    planName: string;
    price: string;
}

export default function MockPaymentModal({ isOpen, onClose, planName, price }: MockPaymentModalProps) {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [success, setSuccess] = useState(false);
    const [formData, setFormData] = useState({ name: '', cardNumber: '', expiry: '', cvv: '' });

    if (!isOpen) return null;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        await new Promise(resolve => setTimeout(resolve, 2000));
        try {
            const { data: { user } } = await supabase.auth.getUser();
            if (!user) throw new Error('Not logged in');
            await supabase.from('profiles').update({ plan: 'pro' }).eq('id', user.id);
            const durationDays = planName.includes('Monthly') ? 30 : planName.includes('Annual') ? 365 : null;
            const expiresAt = durationDays ? new Date(Date.now() + durationDays * 24 * 60 * 60 * 1000).toISOString() : null;
            await supabase.from('subscriptions').insert({
                user_id: user.id,
                plan: planName.includes('Lifetime') ? 'lifetime' : 'pro',
                payment_ref: `MOCK-${Math.random().toString(36).substring(2, 10).toUpperCase()}`,
                status: 'active',
                starts_at: new Date().toISOString(),
                expires_at: expiresAt
            });
            setSuccess(true);
            setTimeout(() => { navigate('/library'); }, 3000);
        } catch (err) {
            console.error('Payment failed mock simulation:', err);
        } finally {
            setLoading(false);
        }
    };

    if (success) {
        return (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4 animate-in fade-in">
                <div className="border rounded-2xl p-10 max-w-sm w-full text-center shadow-2xl relative overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}>
                    <div className="absolute top-0 left-0 w-full h-full pointer-events-none overflow-hidden flex justify-center">
                        <div className="w-2 h-2 bg-red-500 rounded-full animate-ping absolute top-10 left-10" style={{ animationDuration: '1s' }} />
                        <div className="w-2 h-2 bg-blue-500 rounded-full animate-ping absolute top-20 right-20" style={{ animationDuration: '1.2s' }} />
                        <div className="w-2 h-2 bg-green-500 border border-transparent animate-ping absolute bottom-20 left-1/2" style={{ animationDuration: '0.8s' }} />
                    </div>
                    <div className="w-20 h-20 bg-green-500/15 text-green-400 rounded-full flex items-center justify-center mx-auto mb-6 ring-4 ring-green-500/20">
                        <CheckCircle2 className="w-10 h-10" />
                    </div>
                    <h2 className="font-bold text-2xl mb-2" style={{ color: 'var(--text-primary)' }}>Welcome to Pro!</h2>
                    <p className="mb-5" style={{ color: 'var(--text-secondary)' }}>Your payment was successful. Enjoy your premium features.</p>
                    <p className="text-sm" style={{ color: 'var(--text-caption)' }}>Redirecting to library...</p>
                </div>
            </div>
        );
    }

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 backdrop-blur-sm p-4">
            <div className="border rounded-2xl w-full max-w-md shadow-2xl shadow-black/60 overflow-hidden" style={{ backgroundColor: 'var(--bg-surface)', borderColor: 'var(--border-color)' }}>
                <div className="border-b p-6 flex justify-between items-center" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
                    <div>
                        <h2 className="font-semibold text-lg" style={{ color: 'var(--text-primary)' }}>Complete Payment</h2>
                        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Secure checkout for {planName}</p>
                    </div>
                    <div className="text-right">
                        <div className="text-blue-400 font-bold text-xl">{price}</div>
                    </div>
                </div>
                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                    <div className="bg-blue-500/8 border border-blue-500/15 text-blue-300 p-3 rounded-xl text-sm flex items-start gap-2">
                        <Lock className="text-blue-400 w-4 h-4 shrink-0 mt-0.5" />
                        <p>This is a <strong>mock payment flow</strong> for demonstration purposes. Enter any details to proceed. No real charges will occur.</p>
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Name on Card</label>
                        <input required type="text" placeholder="Jane Doe"
                            className="w-full border rounded-xl px-4 py-3 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 outline-none transition-all placeholder:opacity-50"
                            style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                            value={formData.name} onChange={e => setFormData({ ...formData, name: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Card Number</label>
                        <div className="relative">
                            <CreditCard className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                            <input required type="text" maxLength={19} placeholder="0000 0000 0000 0000"
                                className="w-full pl-10 border rounded-xl pr-4 py-3 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 outline-none transition-all font-mono tracking-widest placeholder:opacity-50"
                                style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                                value={formData.cardNumber}
                                onChange={e => setFormData({ ...formData, cardNumber: e.target.value.replace(/\W/gi, '').replace(/(.{4})/g, '$1 ').trim() })} />
                        </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>Expiry Date</label>
                            <div className="relative">
                                <Calendar className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-slate-500" />
                                <input required type="text" maxLength={5} placeholder="MM/YY"
                                    className="w-full pl-10 border rounded-xl pr-4 py-3 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 outline-none transition-all font-mono tracking-widest placeholder:opacity-50"
                                    style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                                    value={formData.expiry}
                                    onChange={e => { let val = e.target.value.replace(/\D/g, ''); if (val.length >= 2) val = val.substring(0, 2) + '/' + val.substring(2, 4); setFormData({ ...formData, expiry: val }); }} />
                            </div>
                        </div>
                        <div>
                            <label className="block text-sm font-medium mb-1.5" style={{ color: 'var(--text-secondary)' }}>CVV</label>
                            <input required type="password" maxLength={3} placeholder="123"
                                className="w-full border rounded-xl px-4 py-3 focus:border-blue-500/50 focus:ring-1 focus:ring-blue-500/20 outline-none transition-all font-mono placeholder:opacity-50"
                                style={{ backgroundColor: 'var(--bg-app)', borderColor: 'var(--border-color)', color: 'var(--text-primary)' }}
                                value={formData.cvv} onChange={e => setFormData({ ...formData, cvv: e.target.value.replace(/\D/g, '') })} />
                        </div>
                    </div>
                    <div className="border-t pt-5 flex justify-end gap-3" style={{ borderColor: 'var(--border-color)' }}>
                        <button type="button" onClick={onClose} className="hover:text-white hover:bg-white/5 px-5 py-2.5 rounded-xl text-sm transition-all" style={{ color: 'var(--text-secondary)' }}>Cancel</button>
                        <button type="submit" disabled={loading} className="bg-green-600 hover:bg-green-500 disabled:opacity-40 text-white px-6 py-2.5 rounded-xl text-sm font-bold transition-all active:scale-95 flex items-center gap-2 hover:shadow-lg hover:shadow-green-500/25">
                            {loading ? (<><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Processing...</>) : (`Pay ${price}`)}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
