import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, ReferenceLine } from 'recharts';
import type { UserProfile, FirePlan } from '@/lib/types';

const fmt = (n: number) => {
  if (n >= 10000000) return `₹${(n / 10000000).toFixed(1)}Cr`;
  if (n >= 100000) return `₹${(n / 100000).toFixed(1)}L`;
  return `₹${new Intl.NumberFormat('en-IN').format(Math.round(n))}`;
};

export function FireProjectionChart({ profile, plan }: { profile: UserProfile; plan: FirePlan }) {
  const annualReturn = profile.riskAppetite === 'aggressive' ? 0.12 : profile.riskAppetite === 'moderate' ? 0.10 : 0.08;
  const monthlySavings = profile.monthlyIncome - profile.monthlyExpenses;
  const data: { age: number; wealth: number; target: number }[] = [];

  let accumulated = profile.savings + profile.investments;
  for (let yr = 0; yr <= Math.min(plan.retirementAge - profile.age + 5, 40); yr++) {
    data.push({ age: profile.age + yr, wealth: Math.round(accumulated), target: plan.wealthTarget });
    accumulated = accumulated * (1 + annualReturn) + monthlySavings * 12;
  }

  return (
    <ResponsiveContainer width="100%" height={260}>
      <LineChart data={data} margin={{ top: 5, right: 10, left: 10, bottom: 5 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" />
        <XAxis dataKey="age" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} label={{ value: 'Age', position: 'insideBottom', offset: -2, style: { fontSize: 11, fill: 'hsl(var(--muted-foreground))' } }} />
        <YAxis tick={{ fontSize: 10, fill: 'hsl(var(--muted-foreground))' }} tickFormatter={fmt} width={55} />
        <Tooltip formatter={(v: number) => fmt(v)} labelFormatter={(l) => `Age ${l}`} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: 12 }} />
        <ReferenceLine y={plan.wealthTarget} stroke="hsl(var(--accent))" strokeDasharray="5 5" label={{ value: 'FIRE Target', position: 'right', style: { fontSize: 10, fill: 'hsl(var(--accent))' } }} />
        <Line type="monotone" dataKey="wealth" stroke="hsl(var(--primary))" strokeWidth={2.5} dot={false} name="Projected Wealth" />
      </LineChart>
    </ResponsiveContainer>
  );
}
