import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import type { TaxInput, TaxComparison } from '@/lib/types';
import { calculateTax } from '@/lib/finance-agents';
import { storage } from '@/lib/storage';
import { Receipt, CheckCircle, AlertCircle, ArrowRight } from 'lucide-react';
import AIAdviceBlock from '@/components/AIAdviceBlock';

const fmt = (n: number) => new Intl.NumberFormat('en-IN').format(Math.round(n));

const defaultTax: TaxInput = { salary: 1200000, rent: 15000, section80C: 100000, section80D: 0, nps: 0, homeLoanInterest: 0 };

export default function TaxWizard({ loading, advice, onGetAdvice }: {
  loading: string | null;
  advice: Record<string, string>;
  onGetAdvice: (section: string, context: Record<string, unknown>) => void;
}) {
  const [input, setInput] = useState<TaxInput>(storage.loadTax() || defaultTax);
  const [result, setResult] = useState<TaxComparison | null>(null);

  const update = (key: keyof TaxInput, value: number) => setInput(prev => ({ ...prev, [key]: value }));

  const calc = () => {
    storage.saveTax(input);
    setResult(calculateTax(input));
  };

  const fields: { key: keyof TaxInput; label: string; help: string }[] = [
    { key: 'salary', label: 'Annual CTC / Salary', help: 'Your total annual compensation' },
    { key: 'rent', label: 'Monthly Rent Paid', help: 'For HRA exemption calculation' },
    { key: 'section80C', label: '80C Investments', help: 'ELSS, PPF, LIC, EPF (max ₹1.5L)' },
    { key: 'section80D', label: '80D Health Insurance', help: 'Medical insurance premium (max ₹25K)' },
    { key: 'nps', label: 'NPS 80CCD(1B)', help: 'Additional NPS deduction (max ₹50K)' },
    { key: 'homeLoanInterest', label: 'Home Loan Interest', help: 'Section 24 deduction (max ₹2L)' },
  ];

  return (
    <div id="tax-wizard">
      <div className="section-header">
        <div className="section-icon bg-success/10">
          <Receipt className="h-5 w-5 text-success" />
        </div>
        <div>
          <h2 className="section-title">Tax Wizard</h2>
          <p className="section-subtitle">Old vs New regime comparison with personalized deduction analysis</p>
        </div>
      </div>

      <Card className="border-border shadow-sm">
        <CardContent className="p-6">
          <div className="input-grid">
            {fields.map(f => (
              <div key={f.key} className="space-y-1.5">
                <Label className="text-xs font-medium text-muted-foreground">{f.label}</Label>
                <div className="relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-mono">₹</span>
                  <Input type="number" value={input[f.key]} onChange={e => update(f.key, Number(e.target.value))} className="h-11 text-sm font-mono pl-7" />
                </div>
                <p className="text-[11px] text-muted-foreground">{f.help}</p>
              </div>
            ))}
          </div>

          <div className="mt-6">
            <Button onClick={calc} className="w-full h-11 font-semibold">
              Compare Tax Regimes →
            </Button>
          </div>

          {result && (
            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <RegimeCard
                  title="Old Regime"
                  tax={result.oldRegimeTax}
                  isWinner={result.oldRegimeTax <= result.newRegimeTax}
                />
                <div className="flex items-center justify-center">
                  <div className="flex flex-col items-center gap-1">
                    <ArrowRight className="h-5 w-5 text-muted-foreground hidden sm:block" />
                    <span className="text-xs font-semibold text-primary">
                      Save ₹{fmt(Math.abs(result.oldRegimeTax - result.newRegimeTax))}
                    </span>
                  </div>
                </div>
                <RegimeCard
                  title="New Regime"
                  tax={result.newRegimeTax}
                  isWinner={result.newRegimeTax < result.oldRegimeTax}
                />
              </div>

              <div className="result-block">
                <p className="text-sm font-semibold flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-primary" />
                  {result.recommendation}
                </p>
              </div>

              {result.missingDeductions.length > 0 && (
                <div className="result-block">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground flex items-center gap-1.5 mb-2">
                    <AlertCircle className="h-3.5 w-3.5 text-accent" /> Deductions You're Missing
                  </p>
                  <ul className="space-y-1.5">
                    {result.missingDeductions.map((d, i) => (
                      <li key={i} className="text-sm flex items-start gap-2">
                        <span className="text-accent mt-0.5">→</span> {d}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              <div className="result-block">
                <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">💡 Tax Saving Tips</p>
                <ul className="space-y-1.5">
                  {result.savingSuggestions.map((s, i) => (
                    <li key={i} className="text-sm flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span> {s}
                    </li>
                  ))}
                </ul>
              </div>
              <AIAdviceBlock section="tax" context={{ input, result } as unknown as Record<string, unknown>} loading={loading} advice={advice} onGetAdvice={onGetAdvice} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function RegimeCard({ title, tax, isWinner }: { title: string; tax: number; isWinner: boolean }) {
  return (
    <div className={`metric-card text-center ${isWinner ? 'ring-2 ring-primary bg-primary/5' : ''}`}>
      <p className="metric-label">{title}</p>
      <p className="metric-value mt-1">₹{fmt(tax)}</p>
      {isWinner && (
        <span className="badge-tag bg-primary/10 text-primary mt-2 text-[11px]">
          ✓ Recommended
        </span>
      )}
    </div>
  );
}
