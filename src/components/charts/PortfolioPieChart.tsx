import { ResponsiveContainer, PieChart, Pie, Cell, Tooltip } from 'recharts';
import type { PortfolioItem } from '@/lib/types';

const COLORS: Record<string, string> = {
  equity: 'hsl(var(--primary))',
  debt: 'hsl(var(--info))',
  hybrid: 'hsl(var(--accent))',
  gold: 'hsl(var(--warning))',
  international: 'hsl(var(--destructive))',
};

const LABELS: Record<string, string> = {
  equity: 'Equity',
  debt: 'Debt',
  hybrid: 'Hybrid',
  gold: 'Gold',
  international: 'International',
};

const fmt = (n: number) => `₹${new Intl.NumberFormat('en-IN').format(Math.round(n))}`;

export function PortfolioPieChart({ items }: { items: PortfolioItem[] }) {
  const breakdown: Record<string, number> = {};
  items.forEach(i => { breakdown[i.category] = (breakdown[i.category] || 0) + i.amount; });

  const data = Object.entries(breakdown).map(([key, value]) => ({
    name: LABELS[key] || key,
    value,
    color: COLORS[key] || 'hsl(var(--muted))',
  }));

  if (data.length === 0) return null;

  return (
    <ResponsiveContainer width="100%" height={220}>
      <PieChart>
        <Pie
          data={data}
          cx="50%"
          cy="50%"
          innerRadius={50}
          outerRadius={85}
          paddingAngle={3}
          dataKey="value"
          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
          labelLine={false}
          style={{ fontSize: 10 }}
        >
          {data.map((entry, i) => (
            <Cell key={i} fill={entry.color} stroke="hsl(var(--card))" strokeWidth={2} />
          ))}
        </Pie>
        <Tooltip formatter={(v: number) => fmt(v)} contentStyle={{ background: 'hsl(var(--card))', border: '1px solid hsl(var(--border))', borderRadius: '8px', fontSize: 12 }} />
      </PieChart>
    </ResponsiveContainer>
  );
}
