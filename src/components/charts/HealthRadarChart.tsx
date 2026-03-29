import { ResponsiveContainer, RadarChart, PolarGrid, PolarAngleAxis, Radar } from 'recharts';
import type { HealthScore } from '@/lib/types';

export function HealthRadarChart({ score }: { score: HealthScore }) {
  const data = [
    { dimension: 'Emergency', value: Math.round(score.emergencyFund.score), fullMark: 100 },
    { dimension: 'Debt', value: Math.round(score.debtLevel.score), fullMark: 100 },
    { dimension: 'Savings', value: Math.round(score.savingsRate.score), fullMark: 100 },
    { dimension: 'Investing', value: Math.round(score.investmentDiversification.score), fullMark: 100 },
    { dimension: 'Retirement', value: Math.round(score.retirementReadiness.score), fullMark: 100 },
    { dimension: 'Tax', value: Math.round(score.taxEfficiency.score), fullMark: 100 },
  ];

  return (
    <ResponsiveContainer width="100%" height={240}>
      <RadarChart data={data} cx="50%" cy="50%" outerRadius="70%">
        <PolarGrid stroke="hsl(var(--border))" />
        <PolarAngleAxis dataKey="dimension" tick={{ fontSize: 11, fill: 'hsl(var(--muted-foreground))' }} />
        <Radar dataKey="value" stroke="hsl(var(--primary))" fill="hsl(var(--primary))" fillOpacity={0.2} strokeWidth={2} />
      </RadarChart>
    </ResponsiveContainer>
  );
}
