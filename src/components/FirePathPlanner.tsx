import { Card, CardContent } from '@/components/ui/card';
import type { FirePlan, UserProfile } from '@/lib/types';
import { Flame, Target, Wallet, Shield, TrendingUp } from 'lucide-react';
import { FireProjectionChart } from '@/components/charts/FireProjectionChart';
import AIAdviceBlock from '@/components/AIAdviceBlock';

const fmt = (n: number) => new Intl.NumberFormat('en-IN').format(Math.round(n));

const allocationColors: Record<string, string> = {
  Equity: 'bg-primary',
  Debt: 'bg-info',
  Gold: 'bg-accent',
  Cash: 'bg-muted-foreground/30',
};

export default function FirePathPlanner({ plan, profile, loading, advice, onGetAdvice }: {
  plan: FirePlan | null;
  profile: UserProfile | null;
  loading: string | null;
  advice: Record<string, string>;
  onGetAdvice: (section: string, context: Record<string, unknown>) => void;
}) {
  if (!plan || !profile) return null;

  const allocationData = [
    { name: 'Equity', value: plan.assetAllocation.equity },
    { name: 'Debt', value: plan.assetAllocation.debt },
    { name: 'Gold', value: plan.assetAllocation.gold },
    { name: 'Cash', value: plan.assetAllocation.cash },
  ];

  return (
    <div id="fire-planner">
      <div className="section-header">
        <div className="section-icon bg-accent/10">
          <Flame className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h2 className="section-title">FIRE Path Planner</h2>
          <p className="section-subtitle">Your roadmap to Financial Independence & Early Retirement</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card className="border-border shadow-sm">
          <CardContent className="p-6">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Key Targets</h3>
            <div className="grid grid-cols-2 gap-4">
              <MetricBox icon={<Target className="h-4 w-4 text-accent" />} label="Retire By Age" value={`${plan.retirementAge}`} suffix="years" />
              <MetricBox icon={<Wallet className="h-4 w-4 text-primary" />} label="Monthly SIP" value={`₹${fmt(plan.monthlySIP)}`} />
              <MetricBox icon={<TrendingUp className="h-4 w-4 text-info" />} label="Wealth Target" value={`₹${fmt(plan.wealthTarget)}`} />
              <MetricBox icon={<Shield className="h-4 w-4 text-success" />} label="Emergency Fund" value={`₹${fmt(plan.emergencyFundTarget)}`} />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border shadow-sm">
          <CardContent className="p-6">
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Asset Allocation</h3>
            <div className="flex rounded-xl overflow-hidden h-10 mb-4">
              {allocationData.map(a => (
                <div
                  key={a.name}
                  className={`${allocationColors[a.name]} flex items-center justify-center text-xs font-semibold text-primary-foreground`}
                  style={{ width: `${a.value}%` }}
                >
                  {a.value >= 12 ? `${a.value}%` : ''}
                </div>
              ))}
            </div>
            <div className="grid grid-cols-2 gap-3">
              {allocationData.map(a => (
                <div key={a.name} className="flex items-center gap-2">
                  <div className={`h-3 w-3 rounded-sm ${allocationColors[a.name]}`} />
                  <span className="text-sm">{a.name}</span>
                  <span className="text-sm font-mono font-semibold ml-auto">{a.value}%</span>
                </div>
              ))}
            </div>
            <div className="divider" />
            <p className="text-xs text-muted-foreground">
              Allocation based on your risk profile. Review quarterly and rebalance if any class drifts &gt;5%.
            </p>
          </CardContent>
        </Card>
      </div>

      <Card className="border-border shadow-sm mt-4">
        <CardContent className="p-6">
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-4">Wealth Projection</h3>
          <FireProjectionChart profile={profile} plan={plan} />
          <AIAdviceBlock section="fire" context={{ ...plan, profile: { age: profile.age, riskAppetite: profile.riskAppetite, monthlyIncome: profile.monthlyIncome, monthlyExpenses: profile.monthlyExpenses } } as unknown as Record<string, unknown>} loading={loading} advice={advice} onGetAdvice={onGetAdvice} />
        </CardContent>
      </Card>
    </div>
  );
}

function MetricBox({ icon, label, value, suffix }: { icon: React.ReactNode; label: string; value: string; suffix?: string }) {
  return (
    <div className="metric-card">
      <div className="flex items-center gap-1.5 mb-2">{icon}<span className="metric-label">{label}</span></div>
      <p className="metric-value">{value}</p>
      {suffix && <span className="text-xs text-muted-foreground">{suffix}</span>}
    </div>
  );
}
