import { useState } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import type { PortfolioItem, PortfolioAnalysis } from '@/lib/types';
import { analyzePortfolio } from '@/lib/finance-agents';
import { storage } from '@/lib/storage';
import { PieChart, Plus, Trash2, BarChart3, ShieldAlert, RefreshCw } from 'lucide-react';
import { PortfolioPieChart } from '@/components/charts/PortfolioPieChart';
import AIAdviceBlock from '@/components/AIAdviceBlock';

const fmt = (n: number) => new Intl.NumberFormat('en-IN').format(n);

const categoryColors: Record<string, string> = {
  equity: 'bg-primary',
  debt: 'bg-info',
  hybrid: 'bg-accent',
  gold: 'bg-warning',
  international: 'bg-destructive/70',
};

const categoryLabels: Record<string, string> = {
  equity: 'Equity',
  debt: 'Debt',
  hybrid: 'Hybrid',
  gold: 'Gold',
  international: 'International',
};

export default function PortfolioXRay({ loading, advice, onGetAdvice }: {
  loading: string | null;
  advice: Record<string, string>;
  onGetAdvice: (section: string, context: Record<string, unknown>) => void;
}) {
  const [items, setItems] = useState<PortfolioItem[]>(
    storage.loadPortfolio().length > 0 ? storage.loadPortfolio() : [
      { name: 'Nifty 50 Index Fund', amount: 200000, category: 'equity' },
      { name: 'HDFC Corporate Bond', amount: 100000, category: 'debt' },
      { name: 'SBI Gold Fund', amount: 50000, category: 'gold' },
    ]
  );
  const [result, setResult] = useState<PortfolioAnalysis | null>(null);

  const addItem = () => setItems(prev => [...prev, { name: '', amount: 0, category: 'equity' }]);
  const removeItem = (i: number) => setItems(prev => prev.filter((_, idx) => idx !== i));
  const updateItem = (i: number, key: keyof PortfolioItem, value: string | number) => {
    setItems(prev => prev.map((item, idx) => idx === i ? { ...item, [key]: value } : item));
  };

  const analyze = () => {
    storage.savePortfolio(items);
    setResult(analyzePortfolio(items));
  };

  const total = items.reduce((s, i) => s + i.amount, 0);

  // category breakdown
  const breakdown: Record<string, number> = {};
  items.forEach(i => { breakdown[i.category] = (breakdown[i.category] || 0) + i.amount; });

  return (
    <div id="portfolio">
      <div className="section-header">
        <div className="section-icon bg-primary/10">
          <PieChart className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 className="section-title">Portfolio X-Ray</h2>
          <p className="section-subtitle">Deep analysis of your mutual fund portfolio — diversification, risk & rebalancing</p>
        </div>
      </div>

      <Card className="border-border shadow-sm">
        <CardContent className="p-6">
          <div className="space-y-3">
            {items.map((item, i) => (
              <div key={i} className="grid grid-cols-[1fr_120px_120px_36px] gap-2 items-end">
                <div className="space-y-1">
                  {i === 0 && <Label className="text-xs text-muted-foreground">Fund / Investment Name</Label>}
                  <Input value={item.name} onChange={e => updateItem(i, 'name', e.target.value)} className="h-10 text-sm" placeholder="Fund name..." />
                </div>
                <div className="space-y-1">
                  {i === 0 && <Label className="text-xs text-muted-foreground">Amount (₹)</Label>}
                  <Input type="number" value={item.amount} onChange={e => updateItem(i, 'amount', Number(e.target.value))} className="h-10 text-sm font-mono" />
                </div>
                <div className="space-y-1">
                  {i === 0 && <Label className="text-xs text-muted-foreground">Category</Label>}
                  <Select value={item.category} onValueChange={v => updateItem(i, 'category', v)}>
                    <SelectTrigger className="h-10 text-sm"><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="equity">Equity</SelectItem>
                      <SelectItem value="debt">Debt</SelectItem>
                      <SelectItem value="hybrid">Hybrid</SelectItem>
                      <SelectItem value="gold">Gold</SelectItem>
                      <SelectItem value="international">International</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button variant="ghost" size="icon" className="h-10 w-10" onClick={() => removeItem(i)}>
                  <Trash2 className="h-4 w-4 text-muted-foreground" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex items-center justify-between mt-4">
            <Button variant="outline" size="sm" onClick={addItem} className="text-xs gap-1">
              <Plus className="h-3.5 w-3.5" /> Add Fund
            </Button>
            <span className="text-sm font-mono font-semibold">Total: ₹{fmt(total)}</span>
          </div>

          {total > 0 && (
            <div className="mt-4">
              <div className="flex rounded-xl overflow-hidden h-6">
                {Object.entries(breakdown).map(([cat, amt]) => (
                  <div
                    key={cat}
                    className={`${categoryColors[cat]} flex items-center justify-center text-[10px] font-semibold text-primary-foreground`}
                    style={{ width: `${(amt / total) * 100}%` }}
                    title={`${categoryLabels[cat]}: ${((amt / total) * 100).toFixed(1)}%`}
                  >
                    {(amt / total) * 100 >= 10 ? `${categoryLabels[cat]} ${((amt / total) * 100).toFixed(0)}%` : ''}
                  </div>
                ))}
              </div>
              <div className="flex flex-wrap gap-3 mt-2">
                {Object.entries(breakdown).map(([cat, amt]) => (
                  <div key={cat} className="flex items-center gap-1.5 text-xs">
                    <div className={`h-2.5 w-2.5 rounded-sm ${categoryColors[cat]}`} />
                    <span>{categoryLabels[cat]}: ₹{fmt(amt)}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          <div className="mt-5">
            <Button onClick={analyze} className="w-full h-11 font-semibold">
              Analyze Portfolio →
            </Button>
          </div>

          {result && (
            <div className="mt-6 space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <div className="metric-card text-center">
                  <div className="flex items-center justify-center gap-1.5 mb-2"><BarChart3 className="h-4 w-4 text-primary" /><span className="metric-label">Diversification</span></div>
                  <p className="text-3xl font-bold font-mono">{result.diversificationScore}<span className="text-sm text-muted-foreground">/100</span></p>
                </div>
                <div className="metric-card text-center">
                  <div className="flex items-center justify-center gap-1.5 mb-2"><ShieldAlert className="h-4 w-4 text-accent" /><span className="metric-label">Risk Level</span></div>
                  <p className="text-3xl font-bold">{result.riskLevel}</p>
                </div>
                <div className="metric-card">
                  <PortfolioPieChart items={items} />
                </div>
              </div>
              <div className="result-block">
                <div className="flex items-center gap-1.5 mb-1">
                  <RefreshCw className="h-3.5 w-3.5 text-primary" />
                  <span className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Rebalancing Plan</span>
                </div>
                <p className="text-sm">{result.rebalancingSuggestion}</p>
              </div>
              <AIAdviceBlock section="portfolio" context={{ items: items.map(i => ({ name: i.name, amount: i.amount, category: i.category })), result } as unknown as Record<string, unknown>} loading={loading} advice={advice} onGetAdvice={onGetAdvice} />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
