import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import type { UserProfile, LifeEvent, LifeEventImpact } from '@/lib/types';
import { analyzeLifeEvent } from '@/lib/finance-agents';
import { CalendarHeart, TrendingUp, AlertTriangle, PiggyBank, Lightbulb } from 'lucide-react';
import AIAdviceBlock from '@/components/AIAdviceBlock';

const events: { value: LifeEvent; label: string; emoji: string; placeholder: string; defaultVal: number }[] = [
  { value: 'salary_hike', label: 'Salary Hike', emoji: '📈', placeholder: 'Hike %', defaultVal: 30 },
  { value: 'bonus', label: 'Bonus', emoji: '🎁', placeholder: 'Amount ₹', defaultVal: 200000 },
  { value: 'marriage', label: 'Marriage', emoji: '💍', placeholder: 'Budget ₹', defaultVal: 1500000 },
  { value: 'buying_house', label: 'Buying House', emoji: '🏠', placeholder: 'Loan ₹', defaultVal: 5000000 },
  { value: 'new_baby', label: 'New Baby', emoji: '👶', placeholder: 'N/A', defaultVal: 0 },
];

export default function LifeEventAdvisor({ profile, loading, advice, onGetAdvice }: {
  profile: UserProfile | null;
  loading: string | null;
  advice: Record<string, string>;
  onGetAdvice: (section: string, context: Record<string, unknown>) => void;
}) {
  const [selected, setSelected] = useState<LifeEvent>('salary_hike');
  const [value, setValue] = useState(30);
  const [result, setResult] = useState<LifeEventImpact | null>(null);

  if (!profile) return null;

  const analyze = () => setResult(analyzeLifeEvent(profile, selected, value));

  const current = events.find(e => e.value === selected)!;

  return (
    <div id="life-events">
      <div className="section-header">
        <div className="section-icon bg-info/10">
          <CalendarHeart className="h-5 w-5 text-info" />
        </div>
        <div>
          <h2 className="section-title">Life Event Advisor</h2>
          <p className="section-subtitle">Get AI-powered financial guidance for major life events</p>
        </div>
      </div>

      <Card className="border-border shadow-sm">
        <CardContent className="p-6">
          <div className="flex flex-wrap gap-2 mb-5">
            {events.map(e => (
              <button
                key={e.value}
                onClick={() => { setSelected(e.value); setValue(e.defaultVal); setResult(null); }}
                className={`px-4 py-2 rounded-xl text-sm font-medium border transition-all ${
                  selected === e.value
                    ? 'bg-primary text-primary-foreground border-primary'
                    : 'bg-card text-foreground border-border hover:border-primary/50'
                }`}
              >
                {e.emoji} {e.label}
              </button>
            ))}
          </div>

          {current.value !== 'new_baby' && (
            <div className="flex gap-3 mb-5">
              <div className="flex-1 space-y-1.5">
                <Label className="text-xs text-muted-foreground">{current.placeholder}</Label>
                <Input type="number" value={value} onChange={e => setValue(Number(e.target.value))} className="h-11 font-mono" />
              </div>
            </div>
          )}

          <Button onClick={analyze} className="w-full h-11 font-semibold">
            Analyze {current.emoji} {current.label} Impact
          </Button>

          {result && (
            <div className="mt-6 space-y-3">
              <h3 className="font-semibold text-sm flex items-center gap-2">
                <span className="text-lg">{current.emoji}</span> {result.event}
              </h3>
              <ResultCard icon={<TrendingUp className="h-4 w-4 text-primary" />} title="Financial Impact" text={result.financialImpact} />
              <ResultCard icon={<PiggyBank className="h-4 w-4 text-success" />} title="Savings Plan" text={result.newSavingsPlan} />
              <ResultCard icon={<AlertTriangle className="h-4 w-4 text-accent" />} title="Key Risks" text={result.risks} />
              <ResultCard icon={<Lightbulb className="h-4 w-4 text-info" />} title="Investment Action" text={result.updatedInvestment} />
              <AIAdviceBlock section="life_event" context={{ event: selected, result, profile: { age: profile.age, monthlyIncome: profile.monthlyIncome, riskAppetite: profile.riskAppetite } } as unknown as Record<string, unknown>} loading={loading} advice={advice} onGetAdvice={onGetAdvice} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function ResultCard({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return (
    <div className="result-block">
      <div className="flex items-center gap-2 mb-1">
        {icon}
        <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{title}</span>
      </div>
      <p className="text-sm">{text}</p>
    </div>
  );
}
