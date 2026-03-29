import { useState, useCallback } from 'react';
import { motion } from 'framer-motion';
import type { UserProfile, HealthScore, FirePlan, ActionItem } from '@/lib/types';
import { calculateHealthScore, calculateFirePlan, generateActionChecklist } from '@/lib/finance-agents';
import { storage } from '@/lib/storage';
import { useAIAdvice } from '@/hooks/use-ai-advice';
import { generatePDFReport } from '@/lib/pdf-export';
import UserProfileInput from '@/components/UserProfileInput';
import MoneyHealthScore from '@/components/MoneyHealthScore';
import FirePathPlanner from '@/components/FirePathPlanner';
import LifeEventAdvisor from '@/components/LifeEventAdvisor';
import TaxWizard from '@/components/TaxWizard';
import CouplePlanner from '@/components/CouplePlanner';
import PortfolioXRay from '@/components/PortfolioXRay';
import ActionChecklist from '@/components/ActionChecklist';
import ThemeToggle from '@/components/ThemeToggle';
import WelcomeSummary from '@/components/WelcomeSummary';
import { Button } from '@/components/ui/button';
import {
  IndianRupee, Activity, Flame, CalendarHeart, Receipt,
  Heart, PieChart, ListChecks, Download, LogOut, RotateCcw
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const navItems = [
  { id: 'profile', label: 'Profile', icon: <IndianRupee className="h-4 w-4" /> },
  { id: 'health-score', label: 'Health Score', icon: <Activity className="h-4 w-4" /> },
  { id: 'fire-planner', label: 'FIRE Plan', icon: <Flame className="h-4 w-4" /> },
  { id: 'life-events', label: 'Life Events', icon: <CalendarHeart className="h-4 w-4" /> },
  { id: 'tax-wizard', label: 'Tax Wizard', icon: <Receipt className="h-4 w-4" /> },
  { id: 'couple-planner', label: 'Couple', icon: <Heart className="h-4 w-4" /> },
  { id: 'portfolio', label: 'Portfolio', icon: <PieChart className="h-4 w-4" /> },
  { id: 'actions', label: 'Actions', icon: <ListChecks className="h-4 w-4" /> },
];

export default function Index() {
  const navigate = useNavigate();
  const [profile, setProfile] = useState<UserProfile | null>(storage.loadProfile());
  const [healthScore, setHealthScore] = useState<HealthScore | null>(null);
  const [firePlan, setFirePlan] = useState<FirePlan | null>(null);
  const [actions, setActions] = useState<ActionItem[]>(storage.loadActions());
  const { loading, advice, getAdvice } = useAIAdvice();
  const userName = JSON.parse(localStorage.getItem('lw_user') || '{}')?.name || 'User';

  const handleLogout = () => {
    localStorage.clear();
    navigate('/');
  };

  const [resetKey, setResetKey] = useState(0);

  const handleReset = () => {
    localStorage.removeItem('lw_profile');
    localStorage.removeItem('lw_partner');
    localStorage.removeItem('lw_tax');
    localStorage.removeItem('lw_portfolio');
    localStorage.removeItem('lw_actions');
    localStorage.removeItem('lw_couple');
    setProfile(null);
    setHealthScore(null);
    setFirePlan(null);
    setActions([]);
    setResetKey(k => k + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProfileUpdate = useCallback((p: UserProfile) => {
    setProfile(p);
    const health = calculateHealthScore(p);
    const fire = calculateFirePlan(p);
    setHealthScore(health);
    setFirePlan(fire);
    const checklist = generateActionChecklist(p, health, fire);
    setActions(checklist);
    storage.saveActions(checklist);
  }, []);

  const toggleAction = (i: number) => {
    setActions(prev => {
      const next = prev.map((item, idx) => idx === i ? { ...item, completed: !item.completed } : item);
      storage.saveActions(next);
      return next;
    });
  };

  const scrollTo = (id: string) => {
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  const handleExportPDF = () => {
    if (profile && healthScore && firePlan) {
      generatePDFReport(profile, healthScore, firePlan, actions);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-background text-foreground"
    >
      {/* Header */}
      <header className="sticky top-0 z-50 border-b border-border bg-card/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded-xl bg-primary flex items-center justify-center shadow-md shadow-primary/20">
                <IndianRupee className="h-5 w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-lg font-bold tracking-tight">LifeWealth AI</h1>
                <p className="text-[11px] text-muted-foreground leading-none">Welcome, {userName}</p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              {healthScore && (
                <div className="hidden sm:flex items-center gap-2 px-3 py-1.5 rounded-lg bg-primary/10 border border-primary/20">
                  <Activity className="h-4 w-4 text-primary" />
                  <span className="text-sm font-mono font-bold text-primary">{healthScore.overall}</span>
                  <span className="text-xs text-muted-foreground">/100</span>
                </div>
              )}
              {profile && healthScore && (
                <Button variant="outline" size="sm" onClick={handleExportPDF} className="gap-1.5">
                  <Download className="h-4 w-4" />
                  <span className="hidden sm:inline">PDF</span>
                </Button>
              )}
              <ThemeToggle />
              <Button variant="outline" size="sm" onClick={handleReset} className="gap-1.5">
                <RotateCcw className="h-4 w-4" />
                <span className="hidden sm:inline">Reset</span>
              </Button>
              <Button variant="ghost" size="sm" onClick={handleLogout} className="gap-1.5 text-muted-foreground">
                <LogOut className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      {/* Sticky nav pills */}
      <nav className="sticky top-16 z-40 border-b border-border bg-background/90 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex gap-1 py-2 overflow-x-auto scrollbar-hide">
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => scrollTo(item.id)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-muted-foreground hover:text-primary hover:bg-primary/5 border border-transparent hover:border-primary/10 transition-colors whitespace-nowrap"
              >
                {item.icon}
                <span className="hidden sm:inline">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      </nav>

      {/* Main content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-10">
        {profile && healthScore && (
          <WelcomeSummary profile={profile} healthScore={healthScore} />
        )}

        <UserProfileInput key={resetKey} onUpdate={handleProfileUpdate} />

        {healthScore && <MoneyHealthScore score={healthScore} loading={loading} advice={advice} onGetAdvice={getAdvice} />}

        {firePlan && <FirePathPlanner plan={firePlan} profile={profile} loading={loading} advice={advice} onGetAdvice={getAdvice} />}

        {profile && <LifeEventAdvisor profile={profile} loading={loading} advice={advice} onGetAdvice={getAdvice} />}

        <TaxWizard loading={loading} advice={advice} onGetAdvice={getAdvice} />

        {profile && <CouplePlanner profile={profile} loading={loading} advice={advice} onGetAdvice={getAdvice} />}

        <PortfolioXRay loading={loading} advice={advice} onGetAdvice={getAdvice} />

        {actions.length > 0 && <ActionChecklist items={actions} onToggle={toggleAction} />}
      </main>

      {/* Footer */}
      <footer className="border-t border-border py-6 mt-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex flex-col sm:flex-row items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-md bg-primary flex items-center justify-center">
                <IndianRupee className="h-3 w-3 text-primary-foreground" />
              </div>
              <span className="text-sm font-semibold">LifeWealth AI</span>
            </div>
            <p className="text-xs text-muted-foreground text-center">
              For educational purposes only. Consult a SEBI-registered financial advisor.
            </p>
          </div>
        </div>
      </footer>
    </motion.div>
  );
}
