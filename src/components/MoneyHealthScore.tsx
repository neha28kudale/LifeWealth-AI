import { Card, CardContent } from '@/components/ui/card';
import type { HealthScore } from '@/lib/types';
import { Activity, Shield, CreditCard, PiggyBank, TrendingUp, Clock, Receipt } from 'lucide-react';
import { HealthRadarChart } from '@/components/charts/HealthRadarChart';
import AIAdviceBlock from '@/components/AIAdviceBlock';

const dimensionIcons: Record<string, React.ReactNode> = {
  'Emergency Fund': <Shield className="h-4 w-4" />,
  'Debt Level': <CreditCard className="h-4 w-4" />,
  'Savings Rate': <PiggyBank className="h-4 w-4" />,
  'Investment Diversification': <TrendingUp className="h-4 w-4" />,
  'Retirement Readiness': <Clock className="h-4 w-4" />,
  'Tax Efficiency': <Receipt className="h-4 w-4" />,
};

function ScoreBar({ score, label, insight }: { score: number; label: string; insight: string }) {
  const getColor = (s: number) => s >= 80 ? 'bg-success' : s >= 60 ? 'bg-primary' : s >= 40 ? 'bg-accent' : 'bg-destructive';
  const getTextColor = (s: number) => s >= 80 ? 'text-success' : s >= 60 ? 'text-primary' : s >= 40 ? 'text-accent' : 'text-destructive';

  return (
    <div className="result-block">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className={getTextColor(score)}>{dimensionIcons[label]}</span>
          <span className="text-sm font-medium">{label}</span>
        </div>
        <span className={`font-mono font-bold text-sm ${getTextColor(score)}`}>{Math.round(score)}/100</span>
      </div>
      <div className="h-2 rounded-full bg-muted mt-2">
        <div className={`h-full rounded-full ${getColor(score)} transition-all`} style={{ width: `${Math.min(100, score)}%` }} />
      </div>
      <p className="text-xs text-muted-foreground mt-1.5">{insight}</p>
    </div>
  );
}

function ScoreRing({ score }: { score: number }) {
  const radius = 56;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (score / 100) * circumference;
  const color = score >= 80 ? 'hsl(var(--score-excellent))' : score >= 60 ? 'hsl(var(--score-good))' : score >= 40 ? 'hsl(var(--score-average))' : 'hsl(var(--score-poor))';
  const grade = score >= 80 ? 'Excellent' : score >= 60 ? 'Good' : score >= 40 ? 'Needs Work' : 'Critical';

  return (
    <div className="score-ring">
      <svg width="140" height="140" viewBox="0 0 140 140">
        <circle cx="70" cy="70" r={radius} fill="none" stroke="hsl(var(--muted))" strokeWidth="8" />
        <circle
          cx="70" cy="70" r={radius} fill="none" stroke={color} strokeWidth="8"
          strokeLinecap="round" strokeDasharray={circumference} strokeDashoffset={offset}
          transform="rotate(-90 70 70)"
        />
      </svg>
      <div className="absolute inset-0 flex flex-col items-center justify-center">
        <span className="text-4xl font-bold font-mono" style={{ color }}>{score}</span>
        <span className="text-xs font-medium text-muted-foreground">{grade}</span>
      </div>
    </div>
  );
}

export default function MoneyHealthScore({ score, loading, advice, onGetAdvice }: {
  score: HealthScore | null;
  loading: string | null;
  advice: Record<string, string>;
  onGetAdvice: (section: string, context: Record<string, unknown>) => void;
}) {
  if (!score) return null;

  return (
    <div id="health-score">
      <div className="section-header">
        <div className="section-icon bg-primary/10">
          <Activity className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 className="section-title">Money Health Score</h2>
          <p className="section-subtitle">Your comprehensive financial wellness across 6 dimensions</p>
        </div>
      </div>

      <Card className="border-border shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-col md:flex-row gap-8">
            <div className="flex flex-col items-center justify-center md:min-w-[200px]">
              <ScoreRing score={score.overall} />
              <p className="text-sm text-muted-foreground mt-3 text-center">Overall Financial Health</p>
              <div className="mt-4 w-full">
                <HealthRadarChart score={score} />
              </div>
            </div>
            <div className="flex-1 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <ScoreBar score={score.emergencyFund.score} label="Emergency Fund" insight={score.emergencyFund.insight} />
              <ScoreBar score={score.debtLevel.score} label="Debt Level" insight={score.debtLevel.insight} />
              <ScoreBar score={score.savingsRate.score} label="Savings Rate" insight={score.savingsRate.insight} />
              <ScoreBar score={score.investmentDiversification.score} label="Investment Diversification" insight={score.investmentDiversification.insight} />
              <ScoreBar score={score.retirementReadiness.score} label="Retirement Readiness" insight={score.retirementReadiness.insight} />
              <ScoreBar score={score.taxEfficiency.score} label="Tax Efficiency" insight={score.taxEfficiency.insight} />
            </div>
          </div>
          <AIAdviceBlock section="health" context={score as unknown as Record<string, unknown>} loading={loading} advice={advice} onGetAdvice={onGetAdvice} />
        </CardContent>
      </Card>
    </div>
  );
}
