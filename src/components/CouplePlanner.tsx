import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import type { UserProfile, PartnerProfile } from '@/lib/types';
import { couplePlan } from '@/lib/finance-agents';
import { storage } from '@/lib/storage';
import { Heart, Users, Wallet, TrendingUp } from 'lucide-react';
import AIAdviceBlock from '@/components/AIAdviceBlock';

const fmt = (n: number) => new Intl.NumberFormat('en-IN').format(Math.round(n));

const defaultPartner: PartnerProfile = { monthlyIncome: 60000, savings: 150000, investments: 200000, debt: 0 };

export default function CouplePlanner({ profile, loading, advice, onGetAdvice }: {
  profile: UserProfile | null;
  loading: string | null;
  advice: Record<string, string>;
  onGetAdvice: (section: string, context: Record<string, unknown>) => void;
}) {
  const [enabled, setEnabled] = useState(storage.loadCoupleEnabled());
  const [partner, setPartner] = useState<PartnerProfile>(storage.loadPartner() || defaultPartner);
  const [result, setResult] = useState<ReturnType<typeof couplePlan> | null>(null);

  const toggle = (v: boolean) => { setEnabled(v); storage.saveCoupleEnabled(v); if (!v) setResult(null); };
  const update = (key: keyof PartnerProfile, value: number) => setPartner(prev => ({ ...prev, [key]: value }));

  const calc = () => {
    if (!profile) return;
    storage.savePartner(partner);
    setResult(couplePlan(profile, partner));
  };

  return (
    <div id="couple-planner">
      <div className="section-header">
        <div className="section-icon bg-destructive/10">
          <Heart className="h-5 w-5 text-destructive" />
        </div>
        <div className="flex-1">
          <h2 className="section-title">Couple's Money Planner</h2>
          <p className="section-subtitle">Joint financial planning optimized for both incomes</p>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-xs text-muted-foreground">{enabled ? 'Active' : 'Off'}</span>
          <Switch checked={enabled} onCheckedChange={toggle} />
        </div>
      </div>

      {enabled && (
        <Card className="border-border shadow-sm">
          <CardContent className="p-6">
            <div className="flex items-center gap-2 mb-4">
              <Users className="h-4 w-4 text-muted-foreground" />
              <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider">Partner's Details</h3>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-5">
              {([
                { key: 'monthlyIncome' as const, label: 'Monthly Income' },
                { key: 'savings' as const, label: 'Savings' },
                { key: 'investments' as const, label: 'Investments' },
                { key: 'debt' as const, label: 'Debt' },
              ]).map(f => (
                <div key={f.key} className="space-y-1.5">
                  <Label className="text-xs text-muted-foreground">{f.label}</Label>
                  <div className="relative">
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-mono">₹</span>
                    <Input type="number" value={partner[f.key]} onChange={e => update(f.key, Number(e.target.value))} className="h-11 text-sm font-mono pl-7" />
                  </div>
                </div>
              ))}
            </div>

            <Button onClick={calc} className="w-full h-11 font-semibold" disabled={!profile}>
              Plan Together →
            </Button>

            {result && (
              <div className="mt-6 space-y-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
                  <div className="metric-card">
                    <div className="flex items-center gap-1.5 mb-1"><TrendingUp className="h-3.5 w-3.5 text-primary" /><span className="metric-label">Net Worth</span></div>
                    <p className="text-xl font-bold font-mono">₹{fmt(result.combinedNetWorth)}</p>
                  </div>
                  <div className="metric-card">
                    <div className="flex items-center gap-1.5 mb-1"><Wallet className="h-3.5 w-3.5 text-success" /><span className="metric-label">Combined Income</span></div>
                    <p className="text-xl font-bold font-mono">₹{fmt(result.combinedIncome)}</p>
                    <span className="text-xs text-muted-foreground">/month</span>
                  </div>
                  <div className="metric-card">
                    <span className="metric-label">Total Savings</span>
                    <p className="text-xl font-bold font-mono mt-1">₹{fmt(result.combinedSavings)}</p>
                  </div>
                  <div className="metric-card">
                    <span className="metric-label">Total Investments</span>
                    <p className="text-xl font-bold font-mono mt-1">₹{fmt(result.combinedInvestments)}</p>
                  </div>
                </div>

                <div className="result-block">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-1">Optimal Savings Split</p>
                  <p className="text-sm font-medium">{result.optimalSavingsSplit}</p>
                </div>

                <div className="result-block">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">🎯 Tax Optimization Tips</p>
                  <ul className="space-y-1.5">
                    {result.taxOptimization.map((t, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <span className="text-primary mt-0.5">•</span> {t}
                      </li>
                    ))}
                  </ul>
                </div>
                <AIAdviceBlock section="couple" context={result as unknown as Record<string, unknown>} loading={loading} advice={advice} onGetAdvice={onGetAdvice} />
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
