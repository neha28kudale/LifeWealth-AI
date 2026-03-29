import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent } from '@/components/ui/card';
import { IndianRupee, ArrowRight, TrendingUp, Shield, PieChart, Zap } from 'lucide-react';

const features = [
  { icon: <TrendingUp className="h-5 w-5" />, title: 'FIRE Path Planner', desc: 'Month-by-month roadmap to financial independence' },
  { icon: <Shield className="h-5 w-5" />, title: 'Money Health Score', desc: 'Comprehensive financial wellness analysis' },
  { icon: <PieChart className="h-5 w-5" />, title: 'Portfolio X-Ray', desc: 'Deep analysis with AI rebalancing suggestions' },
  { icon: <Zap className="h-5 w-5" />, title: 'Tax Wizard', desc: 'Smart tax optimization under Indian tax laws' },
];

export default function Landing() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');

  const handleContinue = () => {
    if (!name.trim()) return;
    localStorage.setItem('lw_user', JSON.stringify({ name: name.trim(), email: email.trim() }));
    navigate('/dashboard');
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.4 }}
      className="min-h-screen bg-background flex flex-col"
    >
      {/* Hero Section */}
      <div className="flex-1 flex items-center justify-center p-4 sm:p-8">
        <div className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          {/* Left: Branding + Features */}
          <div className="space-y-8">
            <div className="space-y-4">
              <div className="inline-flex items-center gap-2.5 px-3 py-1.5 rounded-full bg-primary/10 border border-primary/20">
                <div className="h-6 w-6 rounded-lg bg-primary flex items-center justify-center">
                  <IndianRupee className="h-3.5 w-3.5 text-primary-foreground" />
                </div>
                <span className="text-xs font-semibold text-primary tracking-wide uppercase">LifeWealth AI</span>
              </div>
              <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-foreground leading-[1.1]">
                Your AI-Powered<br />
                <span className="text-primary">Finance Mentor</span>
              </h1>
              <p className="text-base text-muted-foreground max-w-md leading-relaxed">
                Get personalized financial planning, tax optimization, and investment insights — built for India.
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {features.map((f) => (
                <div key={f.title} className="flex items-start gap-3 p-3 rounded-xl bg-card border border-border">
                  <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0 text-primary">
                    {f.icon}
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">{f.title}</p>
                    <p className="text-xs text-muted-foreground leading-snug">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: Login Card */}
          <div className="flex justify-center lg:justify-end">
            <Card className="w-full max-w-sm border-border shadow-2xl shadow-primary/5 bg-card">
              <CardContent className="p-6 space-y-6">
                <div className="text-center space-y-1.5">
                  <h2 className="text-xl font-bold text-foreground">Get Started</h2>
                  <p className="text-sm text-muted-foreground">Enter your name to begin</p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="name" className="text-xs font-medium text-muted-foreground">
                      Name <span className="text-destructive">*</span>
                    </Label>
                    <Input
                      id="name"
                      placeholder="Enter your name"
                      value={name}
                      onChange={e => setName(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleContinue()}
                      className="h-11"
                      autoFocus
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="email" className="text-xs font-medium text-muted-foreground">
                      Email <span className="text-xs text-muted-foreground font-normal">(optional)</span>
                    </Label>
                    <Input
                      id="email"
                      type="email"
                      placeholder="you@example.com"
                      value={email}
                      onChange={e => setEmail(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && handleContinue()}
                      className="h-11"
                    />
                  </div>
                </div>

                <Button
                  className="w-full h-12 gap-2 text-base font-semibold"
                  onClick={handleContinue}
                  disabled={!name.trim()}
                >
                  Continue to Dashboard
                  <ArrowRight className="h-4 w-4" />
                </Button>

                <p className="text-[10px] text-muted-foreground text-center leading-relaxed">
                  For educational purposes only. Consult a SEBI-registered financial advisor.
                </p>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-border py-4 px-6">
        <div className="max-w-5xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-5 w-5 rounded-md bg-primary flex items-center justify-center">
              <IndianRupee className="h-2.5 w-2.5 text-primary-foreground" />
            </div>
            <span className="text-xs font-semibold text-muted-foreground">LifeWealth AI</span>
          </div>
          <span className="text-[10px] text-muted-foreground">Powered by AI • Made for India</span>
        </div>
      </div>
    </motion.div>
  );
}
