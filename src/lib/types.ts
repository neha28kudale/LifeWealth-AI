export interface UserProfile {
  age: number;
  monthlyIncome: number;
  monthlyExpenses: number;
  savings: number;
  investments: number;
  debt: number;
  financialGoals: string;
  riskAppetite: 'conservative' | 'moderate' | 'aggressive';
}

export interface PartnerProfile {
  monthlyIncome: number;
  savings: number;
  investments: number;
  debt: number;
}

export interface HealthScore {
  overall: number;
  emergencyFund: { score: number; insight: string };
  debtLevel: { score: number; insight: string };
  savingsRate: { score: number; insight: string };
  investmentDiversification: { score: number; insight: string };
  retirementReadiness: { score: number; insight: string };
  taxEfficiency: { score: number; insight: string };
}

export interface FirePlan {
  retirementAge: number;
  monthlySIP: number;
  wealthTarget: number;
  emergencyFundTarget: number;
  assetAllocation: { equity: number; debt: number; gold: number; cash: number };
}

export interface LifeEventImpact {
  event: string;
  financialImpact: string;
  newSavingsPlan: string;
  risks: string;
  updatedInvestment: string;
}

export interface TaxComparison {
  oldRegimeTax: number;
  newRegimeTax: number;
  recommendation: string;
  missingDeductions: string[];
  savingSuggestions: string[];
}

export interface TaxInput {
  salary: number;
  rent: number;
  section80C: number;
  section80D: number;
  nps: number;
  homeLoanInterest: number;
}

export interface PortfolioAnalysis {
  diversificationScore: number;
  riskLevel: string;
  rebalancingSuggestion: string;
}

export interface PortfolioItem {
  name: string;
  amount: number;
  category: 'equity' | 'debt' | 'hybrid' | 'gold' | 'international';
}

export interface ActionItem {
  category: string;
  action: string;
  priority: 'high' | 'medium' | 'low';
  completed: boolean;
}

export type LifeEvent = 'salary_hike' | 'bonus' | 'marriage' | 'buying_house' | 'new_baby';
