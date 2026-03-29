import type { UserProfile, HealthScore, FirePlan, LifeEvent, LifeEventImpact, TaxInput, TaxComparison, PortfolioItem, PortfolioAnalysis, ActionItem, PartnerProfile } from './types';

const fmt = (n: number) => new Intl.NumberFormat('en-IN').format(Math.round(n));

// === FINANCIAL PLANNING AGENT ===
export function calculateHealthScore(profile: UserProfile): HealthScore {
  const monthlySavings = profile.monthlyIncome - profile.monthlyExpenses;
  const savingsRate = (monthlySavings / profile.monthlyIncome) * 100;
  const emergencyMonths = profile.savings / profile.monthlyExpenses;
  const debtToIncome = (profile.debt / (profile.monthlyIncome * 12)) * 100;
  const investmentRatio = (profile.investments / (profile.savings + profile.investments)) * 100;

  const emergencyFund = {
    score: Math.min(100, (emergencyMonths / 6) * 100),
    insight: emergencyMonths >= 6 ? `Strong: ${emergencyMonths.toFixed(1)} months covered` : `Build to 6 months. You have ${emergencyMonths.toFixed(1)} months.`,
  };

  const debtLevel = {
    score: Math.max(0, 100 - debtToIncome * 2),
    insight: debtToIncome < 20 ? 'Healthy debt levels' : debtToIncome < 40 ? 'Moderate debt — focus on repayment' : 'High debt — prioritize clearing it',
  };

  const savingsRateScore = {
    score: Math.min(100, savingsRate * 2.5),
    insight: savingsRate >= 30 ? `Excellent savings rate: ${savingsRate.toFixed(0)}%` : savingsRate >= 20 ? `Good rate: ${savingsRate.toFixed(0)}%. Aim for 30%+` : `Low at ${savingsRate.toFixed(0)}%. Target 20%+ minimum`,
  };

  const investmentDiv = {
    score: Math.min(100, investmentRatio * 1.5),
    insight: investmentRatio > 60 ? 'Well-invested portfolio' : investmentRatio > 30 ? 'Moderate allocation — consider increasing' : 'Too much idle cash. Start investing',
  };

  const yearsToRetire = 60 - profile.age;
  const retirementCorpus = profile.investments + (monthlySavings * 12 * yearsToRetire);
  const requiredCorpus = profile.monthlyExpenses * 12 * 25;
  const retirementReadiness = {
    score: Math.min(100, (retirementCorpus / requiredCorpus) * 100),
    insight: retirementCorpus >= requiredCorpus ? 'On track for retirement' : `Gap of ₹${fmt(requiredCorpus - retirementCorpus)}. Increase SIPs.`,
  };

  const taxEfficiency = {
    score: profile.investments > 150000 ? 80 : Math.min(80, (profile.investments / 150000) * 80),
    insight: profile.investments > 150000 ? 'Utilizing 80C well' : 'Max out ₹1.5L under Section 80C',
  };

  const overall = Math.round(
    (emergencyFund.score + debtLevel.score + savingsRateScore.score + investmentDiv.score + retirementReadiness.score + taxEfficiency.score) / 6
  );

  return { overall, emergencyFund, debtLevel, savingsRate: savingsRateScore, investmentDiversification: investmentDiv, retirementReadiness, taxEfficiency };
}

// === FIRE AGENT ===
export function calculateFirePlan(profile: UserProfile): FirePlan {
  const monthlySavings = profile.monthlyIncome - profile.monthlyExpenses;
  const annualExpenses = profile.monthlyExpenses * 12;
  const wealthTarget = annualExpenses * 25; // 25x rule
  const emergencyFundTarget = profile.monthlyExpenses * 6;

  const currentWealth = profile.savings + profile.investments;
  const gap = wealthTarget - currentWealth;
  const annualReturn = profile.riskAppetite === 'aggressive' ? 0.12 : profile.riskAppetite === 'moderate' ? 0.10 : 0.08;

  // Years to FIRE using compound growth
  let years = 0;
  let accumulated = currentWealth;
  while (accumulated < wealthTarget && years < 50) {
    accumulated = accumulated * (1 + annualReturn) + monthlySavings * 12;
    years++;
  }

  const retirementAge = Math.min(profile.age + years, 70);
  const monthlyRate = annualReturn / 12;
  const months = years * 12;
  const monthlySIP = months > 0 ? (gap * monthlyRate) / (Math.pow(1 + monthlyRate, months) - 1) : 0;

  const assetAllocation = profile.riskAppetite === 'aggressive'
    ? { equity: 70, debt: 15, gold: 10, cash: 5 }
    : profile.riskAppetite === 'moderate'
    ? { equity: 50, debt: 30, gold: 10, cash: 10 }
    : { equity: 30, debt: 45, gold: 10, cash: 15 };

  return { retirementAge, monthlySIP: Math.max(0, monthlySIP), wealthTarget, emergencyFundTarget, assetAllocation };
}

// === LIFE EVENT AGENT ===
export function analyzeLifeEvent(profile: UserProfile, event: LifeEvent, eventValue: number): LifeEventImpact {
  const monthlySavings = profile.monthlyIncome - profile.monthlyExpenses;

  switch (event) {
    case 'salary_hike': {
      const newIncome = profile.monthlyIncome * (1 + eventValue / 100);
      const extraSavings = newIncome - profile.monthlyIncome;
      return {
        event: `Salary Hike of ${eventValue}%`,
        financialImpact: `Monthly income increases by ₹${fmt(extraSavings)} to ₹${fmt(newIncome)}`,
        newSavingsPlan: `Save 50% of hike (₹${fmt(extraSavings * 0.5)}) into SIPs, 30% lifestyle, 20% emergency fund`,
        risks: 'Lifestyle inflation. Avoid upgrading lifestyle proportionally.',
        updatedInvestment: `Increase SIP by ₹${fmt(extraSavings * 0.5)}/month. Target equity-heavy allocation.`,
      };
    }
    case 'bonus': {
      return {
        event: `Bonus of ₹${fmt(eventValue)}`,
        financialImpact: `One-time inflow of ₹${fmt(eventValue)}`,
        newSavingsPlan: `Invest 60% (₹${fmt(eventValue * 0.6)}), clear debt 20%, emergency 20%`,
        risks: 'Temptation to splurge. Automate investment before spending.',
        updatedInvestment: `Lump sum into diversified equity fund. Consider debt repayment if > 10% interest.`,
      };
    }
    case 'marriage': {
      const cost = eventValue || 1000000;
      return {
        event: 'Marriage',
        financialImpact: `Estimated cost: ₹${fmt(cost)}. May impact savings by ${Math.round(cost / monthlySavings)} months.`,
        newSavingsPlan: `Start a dedicated SIP of ₹${fmt(cost / 24)}/month if planning in 2 years`,
        risks: 'Overspending, loans for wedding. Set a strict budget.',
        updatedInvestment: 'Park wedding fund in liquid/ultra-short debt funds. Avoid equity for < 2yr goals.',
      };
    }
    case 'buying_house': {
      const emi = eventValue * 0.007; // rough EMI estimate
      return {
        event: 'Buying House',
        financialImpact: `Estimated EMI: ₹${fmt(emi)}/month on ₹${fmt(eventValue)} loan. Down payment: ₹${fmt(eventValue * 0.2)}`,
        newSavingsPlan: `Ensure EMI < 40% of income. Current ratio: ${((emi / profile.monthlyIncome) * 100).toFixed(0)}%`,
        risks: 'Over-leveraging. Keep total EMIs under 50% of income.',
        updatedInvestment: 'Reduce equity allocation slightly. Build 6-month EMI buffer.',
      };
    }
    case 'new_baby': {
      const monthlyExtra = 15000;
      return {
        event: 'New Baby',
        financialImpact: `Additional ₹${fmt(monthlyExtra)}/month in expenses. ₹18L+ for education over 18 years.`,
        newSavingsPlan: `Start child education SIP of ₹5,000-10,000/month in equity funds`,
        risks: 'Underestimating education inflation (10-12% in India). Start early.',
        updatedInvestment: 'Open Sukanya Samriddhi (girl) or PPF. Add term insurance cover.',
      };
    }
  }
}

// === TAX AGENT ===
export function calculateTax(input: TaxInput): TaxComparison {
  const { salary, rent, section80C, section80D, nps, homeLoanInterest } = input;

  // Old regime
  const hra = Math.min(rent * 12, salary * 0.5, salary - (salary * 0.4));
  const standardDeduction = 50000;
  const old80C = Math.min(section80C, 150000);
  const old80D = Math.min(section80D, 25000);
  const oldNPS = Math.min(nps, 50000);
  const oldHomeLoan = Math.min(homeLoanInterest, 200000);
  const oldTaxableIncome = Math.max(0, salary - standardDeduction - old80C - old80D - oldNPS - oldHomeLoan - Math.min(hra, rent * 12 * 0.5));

  const oldRegimeTax = calculateOldRegimeSlabs(oldTaxableIncome);

  // New regime (FY 2024-25)
  const newTaxableIncome = Math.max(0, salary - 75000); // standard deduction only
  const newRegimeTax = calculateNewRegimeSlabs(newTaxableIncome);

  const missingDeductions: string[] = [];
  if (section80C < 150000) missingDeductions.push(`Section 80C: Invest ₹${fmt(150000 - section80C)} more (ELSS, PPF, LIC)`);
  if (section80D < 25000) missingDeductions.push(`Section 80D: Get health insurance (₹${fmt(25000 - section80D)} deduction available)`);
  if (nps < 50000) missingDeductions.push(`NPS 80CCD(1B): Invest ₹${fmt(50000 - nps)} more for extra deduction`);
  if (homeLoanInterest === 0) missingDeductions.push('Section 24: Home loan interest deduction up to ₹2L available');

  const savingSuggestions = [
    'Max out 80C with ELSS for tax saving + equity growth',
    'Consider NPS for additional ₹50K deduction under 80CCD(1B)',
    'Get health insurance if not covered (80D)',
    salary > 1500000 ? 'New regime may be better for high income with few deductions' : 'Old regime likely better if you have investments & home loan',
  ];

  return {
    oldRegimeTax,
    newRegimeTax,
    recommendation: oldRegimeTax < newRegimeTax ? 'Old regime saves you more' : 'New regime is more beneficial',
    missingDeductions,
    savingSuggestions,
  };
}

function calculateOldRegimeSlabs(income: number): number {
  if (income <= 250000) return 0;
  let tax = 0;
  if (income > 250000) tax += Math.min(income - 250000, 250000) * 0.05;
  if (income > 500000) tax += Math.min(income - 500000, 500000) * 0.2;
  if (income > 1000000) tax += (income - 1000000) * 0.3;
  tax += tax * 0.04; // cess
  return Math.round(tax);
}

function calculateNewRegimeSlabs(income: number): number {
  if (income <= 300000) return 0;
  let tax = 0;
  if (income > 300000) tax += Math.min(income - 300000, 400000) * 0.05;
  if (income > 700000) tax += Math.min(income - 700000, 300000) * 0.10;
  if (income > 1000000) tax += Math.min(income - 1000000, 200000) * 0.15;
  if (income > 1200000) tax += Math.min(income - 1200000, 300000) * 0.20;
  if (income > 1500000) tax += (income - 1500000) * 0.30;
  tax += tax * 0.04; // cess
  // Rebate u/s 87A for income up to 7L
  if (income <= 700000) tax = 0;
  return Math.round(tax);
}

// === PORTFOLIO AGENT ===
export function analyzePortfolio(items: PortfolioItem[]): PortfolioAnalysis {
  if (items.length === 0) return { diversificationScore: 0, riskLevel: 'N/A', rebalancingSuggestion: 'Add investments to analyze' };

  const total = items.reduce((s, i) => s + i.amount, 0);
  const categories = new Set(items.map(i => i.category));
  const categoryWeights: Record<string, number> = {};
  items.forEach(i => { categoryWeights[i.category] = (categoryWeights[i.category] || 0) + i.amount / total; });

  const diversificationScore = Math.min(100, categories.size * 20 + (1 - Math.max(...Object.values(categoryWeights))) * 50);

  const equityWeight = categoryWeights['equity'] || 0;
  const riskLevel = equityWeight > 0.7 ? 'High' : equityWeight > 0.4 ? 'Moderate' : 'Low';

  const suggestions: string[] = [];
  if (!categoryWeights['debt']) suggestions.push('Add debt funds for stability');
  if (!categoryWeights['gold']) suggestions.push('Consider 5-10% gold allocation');
  if (!categoryWeights['international']) suggestions.push('Add international exposure for diversification');
  if (equityWeight > 0.7) suggestions.push('Reduce equity to under 70% for balance');
  if (equityWeight < 0.3) suggestions.push('Increase equity for long-term growth');

  return {
    diversificationScore: Math.round(diversificationScore),
    riskLevel,
    rebalancingSuggestion: suggestions.length > 0 ? suggestions.join('. ') : 'Portfolio is well-balanced',
  };
}

// === ACTION AGENT ===
export function generateActionChecklist(profile: UserProfile, health: HealthScore, fire: FirePlan): ActionItem[] {
  const items: ActionItem[] = [];

  if (health.emergencyFund.score < 80) {
    items.push({ category: 'Emergency Fund', action: `Build emergency fund to ₹${fmt(fire.emergencyFundTarget)}`, priority: 'high', completed: false });
  }
  if (health.debtLevel.score < 60) {
    items.push({ category: 'Debt', action: `Clear high-interest debt (₹${fmt(profile.debt)})`, priority: 'high', completed: false });
  }
  items.push({ category: 'SIP', action: `Start/increase SIP to ₹${fmt(fire.monthlySIP)}/month`, priority: 'high', completed: false });
  if (health.taxEfficiency.score < 80) {
    items.push({ category: 'Tax', action: 'Max out Section 80C (₹1.5L) with ELSS/PPF', priority: 'medium', completed: false });
    items.push({ category: 'Tax', action: 'Invest ₹50K in NPS for 80CCD(1B)', priority: 'medium', completed: false });
  }
  items.push({ category: 'Insurance', action: 'Get term insurance (10x annual income)', priority: 'high', completed: false });
  items.push({ category: 'Insurance', action: 'Get health insurance (₹10L+ cover)', priority: 'high', completed: false });
  if (health.retirementReadiness.score < 50) {
    items.push({ category: 'Retirement', action: 'Increase retirement corpus contribution', priority: 'medium', completed: false });
  }
  items.push({ category: 'Risk', action: 'Review and rebalance portfolio quarterly', priority: 'low', completed: false });
  items.push({ category: 'Risk', action: 'Create a will and nominate beneficiaries', priority: 'medium', completed: false });

  return items;
}

// === COUPLE PLANNER ===
export function couplePlan(profile: UserProfile, partner: PartnerProfile) {
  const combinedIncome = profile.monthlyIncome + partner.monthlyIncome;
  const combinedSavings = profile.savings + partner.savings;
  const combinedInvestments = profile.investments + partner.investments;
  const combinedDebt = profile.debt + partner.debt;
  const combinedNetWorth = combinedSavings + combinedInvestments - combinedDebt;

  const userShare = profile.monthlyIncome / combinedIncome;
  const partnerShare = partner.monthlyIncome / combinedIncome;

  return {
    combinedNetWorth,
    combinedIncome,
    optimalSavingsSplit: `Primary: ${(userShare * 100).toFixed(0)}% | Partner: ${(partnerShare * 100).toFixed(0)}% (proportional to income)`,
    taxOptimization: [
      'File taxes separately to maximize slab benefits',
      'Invest in spouse name if in lower tax bracket',
      'Split HRA claims if both pay rent',
      'Both should max out individual 80C limits (₹3L total)',
    ],
    combinedSavings,
    combinedInvestments,
    combinedDebt,
  };
}
