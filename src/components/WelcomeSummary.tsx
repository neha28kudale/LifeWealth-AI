import { Card, CardContent } from '@/components/ui/card';
import type { UserProfile, HealthScore } from '@/lib/types';
import { IndianRupee, TrendingUp, Percent, Activity } from 'lucide-react';

interface Props {
  profile: UserProfile;
  healthScore: HealthScore;
}

export default function WelcomeSummary({ profile, healthScore }: Props) {
  const netWorth = profile.savings + profile.investments - profile.debt;
  const savingsRate = profile.monthlyIncome > 0
    ? Math.round(((profile.monthlyIncome - profile.monthlyExpenses) / profile.monthlyIncome) * 100)
    : 0;
  const monthlySurplus = profile.monthlyIncome - profile.monthlyExpenses;

  const metrics = [
    {
      label: 'Net Worth',
      value: `₹${netWorth.toLocaleString('en-IN')}`,
      icon: <IndianRupee className="h-5 w-5" />,
      color: netWorth >= 0 ? 'text-emerald-500' : 'text-red-500',
      bg: netWorth >= 0 ? 'bg-emerald-500/10' : 'bg-red-500/10',
    },
    {
      label: 'Health Score',
      value: `${healthScore.overall}/100`,
      icon: <Activity className="h-5 w-5" />,
      color: healthScore.overall >= 70 ? 'text-emerald-500' : healthScore.overall >= 40 ? 'text-amber-500' : 'text-red-500',
      bg: healthScore.overall >= 70 ? 'bg-emerald-500/10' : healthScore.overall >= 40 ? 'bg-amber-500/10' : 'bg-red-500/10',
    },
    {
      label: 'Savings Rate',
      value: `${savingsRate}%`,
      icon: <Percent className="h-5 w-5" />,
      color: savingsRate >= 30 ? 'text-emerald-500' : savingsRate >= 15 ? 'text-amber-500' : 'text-red-500',
      bg: savingsRate >= 30 ? 'bg-emerald-500/10' : savingsRate >= 15 ? 'bg-amber-500/10' : 'bg-red-500/10',
    },
    {
      label: 'Monthly Surplus',
      value: `₹${monthlySurplus.toLocaleString('en-IN')}`,
      icon: <TrendingUp className="h-5 w-5" />,
      color: monthlySurplus > 0 ? 'text-emerald-500' : 'text-red-500',
      bg: monthlySurplus > 0 ? 'bg-emerald-500/10' : 'bg-red-500/10',
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {metrics.map((m) => (
        <Card key={m.label} className="border-border shadow-sm">
          <CardContent className="p-4 flex items-center gap-3">
            <div className={`h-10 w-10 rounded-xl flex items-center justify-center ${m.bg}`}>
              <span className={m.color}>{m.icon}</span>
            </div>
            <div>
              <p className="text-xs text-muted-foreground font-medium">{m.label}</p>
              <p className={`text-lg font-bold font-mono ${m.color}`}>{m.value}</p>
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
