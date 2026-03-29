import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import type { ActionItem } from '@/lib/types';
import { ListChecks, AlertCircle, Minus } from 'lucide-react';

const priorityConfig: Record<string, { color: string; bg: string; label: string }> = {
  high: { color: 'text-destructive', bg: 'bg-destructive/10', label: 'High' },
  medium: { color: 'text-accent', bg: 'bg-accent/10', label: 'Medium' },
  low: { color: 'text-muted-foreground', bg: 'bg-muted', label: 'Low' },
};

const categoryEmojis: Record<string, string> = {
  'Emergency Fund': '🛡️',
  'Debt': '💳',
  'SIP': '📈',
  'Tax': '🧾',
  'Insurance': '🏥',
  'Retirement': '🏖️',
  'Risk': '⚖️',
};

export default function ActionChecklist({ items, onToggle }: { items: ActionItem[]; onToggle: (i: number) => void }) {
  if (items.length === 0) return null;

  const completed = items.filter(i => i.completed).length;

  return (
    <div id="actions">
      <div className="section-header">
        <div className="section-icon bg-primary/10">
          <ListChecks className="h-5 w-5 text-primary" />
        </div>
        <div className="flex-1">
          <h2 className="section-title">Action Checklist</h2>
          <p className="section-subtitle">Your personalized financial action plan</p>
        </div>
        <div className="badge-tag bg-primary/10 text-primary font-mono">
          {completed}/{items.length} done
        </div>
      </div>

      <Card className="border-border shadow-sm">
        <CardContent className="p-6">
          {/* Progress bar */}
          <div className="mb-5">
            <div className="h-2 rounded-full bg-muted">
              <div className="h-full rounded-full bg-primary transition-all" style={{ width: `${(completed / items.length) * 100}%` }} />
            </div>
          </div>

          <div className="space-y-1">
            {items.map((item, i) => {
              const p = priorityConfig[item.priority];
              return (
                <div
                  key={i}
                  className={`flex items-start gap-3 p-3 rounded-xl transition-colors ${item.completed ? 'opacity-60' : 'hover:bg-muted/50'}`}
                >
                  <Checkbox checked={item.completed} onCheckedChange={() => onToggle(i)} className="mt-0.5" />
                  <div className="flex-1 min-w-0">
                    <p className={`text-sm font-medium ${item.completed ? 'line-through text-muted-foreground' : ''}`}>
                      {categoryEmojis[item.category] || '📋'} {item.action}
                    </p>
                    <div className="flex items-center gap-2 mt-1">
                      <span className="text-xs text-muted-foreground">{item.category}</span>
                      <span className={`badge-tag ${p.bg} ${p.color} text-[10px]`}>{p.label}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
