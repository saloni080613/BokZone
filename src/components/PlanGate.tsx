import { Link } from 'react-router-dom';
import { Lock } from 'lucide-react';

interface PlanGateProps {
    userPlan: string;
    requiredPlan?: string;
    featureName: string;
    children: React.ReactNode;
    fallback?: React.ReactNode;
    hideEntirely?: boolean;
}

export default function PlanGate({ userPlan, requiredPlan = 'pro', featureName, children, fallback, hideEntirely = false }: PlanGateProps) {
    const hasAccess = userPlan === 'pro' || userPlan === 'institution' || userPlan === requiredPlan;

    if (hasAccess) { return <>{children}</>; }
    if (hideEntirely) { return null; }
    if (fallback) { return <>{fallback}</>; }

    return (
        <div className="border rounded-2xl overflow-hidden cursor-not-allowed relative group" style={{ backgroundColor: 'var(--bg-card)', borderColor: 'var(--border-color)' }}>
            <div className="opacity-30 pointer-events-none blur-[1px] transition-all duration-300">
                {children}
            </div>
            <div className="absolute inset-0 flex flex-col items-center justify-center p-6 text-center backdrop-blur-[3px]" style={{ backgroundColor: 'rgba(0,0,0,0.5)' }}>
                <div className="w-12 h-12 bg-amber-500/10 border border-amber-500/20 text-amber-400 rounded-2xl flex items-center justify-center mb-4 group-hover:bg-amber-500/15 transition-colors">
                    <Lock className="w-5 h-5" />
                </div>
                <h3 className="font-bold text-base mb-1.5" style={{ color: 'var(--text-primary)' }}>{featureName} is a Pro Feature</h3>
                <p className="text-sm mb-5 max-w-xs leading-relaxed" style={{ color: 'var(--text-secondary)' }}>Upgrade to BokZone Pro to unlock this feature and supercharge your reading experience.</p>
                <Link to="/upgrade" className="bg-blue-600 hover:bg-blue-500 text-white px-5 py-2 rounded-xl text-sm font-semibold transition-all hover:shadow-lg hover:shadow-blue-500/25">
                    View Plans
                </Link>
            </div>
        </div>
    );
}
