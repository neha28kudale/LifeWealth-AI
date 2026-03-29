import type { UserProfile, HealthScore, FirePlan, ActionItem, PortfolioItem } from '@/lib/types';

const fmt = (n: number) => new Intl.NumberFormat('en-IN').format(Math.round(n));

export async function generatePDFReport(
  profile: UserProfile,
  healthScore: HealthScore,
  firePlan: FirePlan,
  actions: ActionItem[],
) {
  // Dynamic import to keep bundle small
  const jsPDF = (await import('jspdf')).default;
  const doc = new jsPDF('p', 'mm', 'a4');
  const W = 210;
  const margin = 20;
  const contentW = W - margin * 2;
  let y = margin;

  const colors = {
    primary: [22, 163, 74] as [number, number, number],
    text: [30, 30, 40] as [number, number, number],
    muted: [120, 120, 140] as [number, number, number],
    bg: [245, 247, 250] as [number, number, number],
    white: [255, 255, 255] as [number, number, number],
  };

  // Header
  doc.setFillColor(...colors.primary);
  doc.rect(0, 0, W, 35, 'F');
  doc.setTextColor(...colors.white);
  doc.setFontSize(22);
  doc.setFont('helvetica', 'bold');
  doc.text('LifeWealth AI', margin, 18);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text('Personal Financial Analysis Report', margin, 27);
  doc.text(new Date().toLocaleDateString('en-IN', { day: 'numeric', month: 'long', year: 'numeric' }), W - margin, 27, { align: 'right' });
  y = 45;

  // Profile Summary
  doc.setTextColor(...colors.text);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Your Financial Profile', margin, y);
  y += 8;

  doc.setFillColor(...colors.bg);
  doc.roundedRect(margin, y, contentW, 28, 3, 3, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...colors.muted);
  const profileItems = [
    [`Age: ${profile.age}`, `Income: ₹${fmt(profile.monthlyIncome)}/mo`, `Expenses: ₹${fmt(profile.monthlyExpenses)}/mo`],
    [`Savings: ₹${fmt(profile.savings)}`, `Investments: ₹${fmt(profile.investments)}`, `Debt: ₹${fmt(profile.debt)}`],
    [`Risk: ${profile.riskAppetite}`, `Goals: ${profile.financialGoals.slice(0, 60)}`, ''],
  ];
  profileItems.forEach((row, i) => {
    row.forEach((text, j) => {
      if (text) doc.text(text, margin + 4 + j * 57, y + 7 + i * 8);
    });
  });
  y += 35;

  // Health Score
  doc.setTextColor(...colors.text);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('Money Health Score', margin, y);
  doc.setFontSize(28);
  doc.setTextColor(...colors.primary);
  doc.text(`${healthScore.overall}/100`, W - margin, y, { align: 'right' });
  y += 8;

  const dimensions = [
    { label: 'Emergency Fund', score: healthScore.emergencyFund, },
    { label: 'Debt Level', score: healthScore.debtLevel },
    { label: 'Savings Rate', score: healthScore.savingsRate },
    { label: 'Investment Diversification', score: healthScore.investmentDiversification },
    { label: 'Retirement Readiness', score: healthScore.retirementReadiness },
    { label: 'Tax Efficiency', score: healthScore.taxEfficiency },
  ];

  dimensions.forEach(d => {
    doc.setFillColor(...colors.bg);
    doc.roundedRect(margin, y, contentW, 10, 2, 2, 'F');

    // Score bar
    const barW = (d.score.score / 100) * (contentW - 40);
    doc.setFillColor(...colors.primary);
    doc.roundedRect(margin + 2, y + 7, Math.max(barW, 2), 2, 1, 1, 'F');

    doc.setFontSize(9);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...colors.text);
    doc.text(d.label, margin + 4, y + 5.5);
    doc.setTextColor(...colors.primary);
    doc.text(`${Math.round(d.score.score)}`, W - margin - 4, y + 5.5, { align: 'right' });

    y += 12;
  });
  y += 5;

  // FIRE Plan
  doc.setTextColor(...colors.text);
  doc.setFontSize(14);
  doc.setFont('helvetica', 'bold');
  doc.text('FIRE Path Plan', margin, y);
  y += 8;

  doc.setFillColor(...colors.bg);
  doc.roundedRect(margin, y, contentW, 20, 3, 3, 'F');
  doc.setFontSize(9);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(...colors.muted);
  const fireItems = [
    [`Retirement Age: ${firePlan.retirementAge}`, `Monthly SIP: ₹${fmt(firePlan.monthlySIP)}`],
    [`Wealth Target: ₹${fmt(firePlan.wealthTarget)}`, `Emergency Fund: ₹${fmt(firePlan.emergencyFundTarget)}`],
  ];
  fireItems.forEach((row, i) => {
    row.forEach((text, j) => {
      doc.text(text, margin + 4 + j * 85, y + 7 + i * 7);
    });
  });
  y += 28;

  // Asset Allocation
  doc.setTextColor(...colors.text);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'bold');
  doc.text('Asset Allocation:', margin, y);
  doc.setFont('helvetica', 'normal');
  doc.setFontSize(9);
  doc.setTextColor(...colors.muted);
  doc.text(`Equity: ${firePlan.assetAllocation.equity}%  |  Debt: ${firePlan.assetAllocation.debt}%  |  Gold: ${firePlan.assetAllocation.gold}%  |  Cash: ${firePlan.assetAllocation.cash}%`, margin + 40, y);
  y += 10;

  // Action Checklist
  if (actions.length > 0) {
    if (y > 240) { doc.addPage(); y = margin; }
    doc.setTextColor(...colors.text);
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.text('Action Checklist', margin, y);
    y += 8;

    actions.forEach(a => {
      if (y > 275) { doc.addPage(); y = margin; }
      doc.setFillColor(...colors.bg);
      doc.roundedRect(margin, y, contentW, 8, 2, 2, 'F');
      doc.setFontSize(8);
      doc.setFont('helvetica', 'normal');
      doc.setTextColor(a.completed ? 120 : 30, a.completed ? 120 : 30, a.completed ? 140 : 40);
      const status = a.completed ? '✓' : '○';
      doc.text(`${status}  [${a.priority.toUpperCase()}] ${a.action}`, margin + 3, y + 5.5);
      y += 10;
    });
  }

  // Footer
  y = 287;
  doc.setDrawColor(...colors.bg);
  doc.line(margin, y - 5, W - margin, y - 5);
  doc.setFontSize(7);
  doc.setTextColor(...colors.muted);
  doc.text('LifeWealth AI — For educational purposes only. Consult a SEBI-registered financial advisor.', W / 2, y, { align: 'center' });

  doc.save('LifeWealth-AI-Financial-Report.pdf');
}
