import { useState, useEffect } from 'react';
import { Card, CardContent } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Button } from '@/components/ui/button';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import type { UserProfile } from '@/lib/types';
import { storage } from '@/lib/storage';
import { User, Briefcase, Wallet, PiggyBank, TrendingUp, CreditCard, Target, Shield } from 'lucide-react';

const defaults: UserProfile = {
  age: 0, monthlyIncome: 0, monthlyExpenses: 0,
  savings: 0, investments: 0, debt: 0,
  financialGoals: '',
  riskAppetite: 'moderate',
};

const riskDescriptions = {
  conservative: 'Lower risk, stable returns. Ideal for short-term goals.',
  moderate: 'Balanced approach. Mix of equity & debt for steady growth.',
  aggressive: 'Higher risk, higher potential returns. For long-term wealth building.',
};

export default function UserProfileInput({ onUpdate }: { onUpdate: (p: UserProfile) => void }) {
  const [profile, setProfile] = useState<UserProfile>(() => storage.loadProfile() || defaults);
  const [saved, setSaved] = useState(false);

  // Re-check storage on mount and when localStorage is cleared externally
  useEffect(() => {
    const stored = storage.loadProfile();
    if (!stored) {
      setProfile({ ...defaults });
    }
    onUpdate(stored || defaults);
  }, []);

  const update = (key: keyof UserProfile, value: string | number) => {
    setProfile(prev => ({ ...prev, [key]: value }));
    setSaved(false);
  };

  const save = () => {
    storage.saveProfile(profile);
    onUpdate(profile);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const fields: { key: keyof UserProfile; label: string; icon: React.ReactNode; prefix?: string }[] = [
    { key: 'age', label: 'Your Age', icon: <User className="h-4 w-4" /> },
    { key: 'monthlyIncome', label: 'Monthly Income', icon: <Briefcase className="h-4 w-4" />, prefix: '₹' },
    { key: 'monthlyExpenses', label: 'Monthly Expenses', icon: <Wallet className="h-4 w-4" />, prefix: '₹' },
    { key: 'savings', label: 'Total Savings', icon: <PiggyBank className="h-4 w-4" />, prefix: '₹' },
    { key: 'investments', label: 'Total Investments', icon: <TrendingUp className="h-4 w-4" />, prefix: '₹' },
    { key: 'debt', label: 'Outstanding Debt', icon: <CreditCard className="h-4 w-4" />, prefix: '₹' },
  ];

  return (
    <div id="profile">
      <div className="section-header">
        <div className="section-icon bg-primary/10">
          <User className="h-5 w-5 text-primary" />
        </div>
        <div>
          <h2 className="section-title">Your Financial Profile</h2>
          <p className="section-subtitle">Tell us about yourself to get personalized insights</p>
        </div>
      </div>

      <Card className="border-border shadow-sm">
        <CardContent className="p-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {fields.map(f => (
              <div key={f.key} className="space-y-2">
                <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                  {f.icon} {f.label}
                </Label>
                <div className="relative">
                  {f.prefix && (
                    <span className="absolute left-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground font-mono">{f.prefix}</span>
                  )}
                  <Input
                    type="number"
                    value={profile[f.key] as number}
                    onChange={e => update(f.key, Number(e.target.value))}
                    className={`h-11 text-sm font-mono ${f.prefix ? 'pl-7' : ''}`}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="divider" />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <Shield className="h-4 w-4" /> Risk Appetite
              </Label>
              <Select value={profile.riskAppetite} onValueChange={v => update('riskAppetite', v)}>
                <SelectTrigger className="h-11 text-sm"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="conservative">🛡️ Conservative</SelectItem>
                  <SelectItem value="moderate">⚖️ Moderate</SelectItem>
                  <SelectItem value="aggressive">🚀 Aggressive</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground">{riskDescriptions[profile.riskAppetite]}</p>
            </div>
            <div className="space-y-2">
              <Label className="text-xs font-medium text-muted-foreground flex items-center gap-1.5">
                <Target className="h-4 w-4" /> Financial Goals
              </Label>
              <Textarea
                value={profile.financialGoals}
                onChange={e => update('financialGoals', e.target.value)}
                className="min-h-[44px] text-sm resize-none"
                placeholder="e.g., Retire by 45, buy a home, child education fund..."
                rows={2}
              />
            </div>
          </div>

          <div className="mt-6">
            <Button onClick={save} size="lg" className="w-full h-12 text-base font-semibold">
              {saved ? '✓ Analysis Updated' : 'Analyze My Finances →'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
