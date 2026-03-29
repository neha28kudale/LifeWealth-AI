import type { UserProfile, PartnerProfile, TaxInput, PortfolioItem, ActionItem } from './types';

const KEYS = {
  profile: 'lw_profile',
  partner: 'lw_partner',
  tax: 'lw_tax',
  portfolio: 'lw_portfolio',
  actions: 'lw_actions',
  coupleEnabled: 'lw_couple',
} as const;

function save<T>(key: string, data: T) {
  localStorage.setItem(key, JSON.stringify(data));
}

function load<T>(key: string): T | null {
  const raw = localStorage.getItem(key);
  if (!raw) return null;
  try { return JSON.parse(raw); } catch { return null; }
}

export const storage = {
  saveProfile: (p: UserProfile) => save(KEYS.profile, p),
  loadProfile: () => load<UserProfile>(KEYS.profile),
  savePartner: (p: PartnerProfile) => save(KEYS.partner, p),
  loadPartner: () => load<PartnerProfile>(KEYS.partner),
  saveTax: (t: TaxInput) => save(KEYS.tax, t),
  loadTax: () => load<TaxInput>(KEYS.tax),
  savePortfolio: (items: PortfolioItem[]) => save(KEYS.portfolio, items),
  loadPortfolio: () => load<PortfolioItem[]>(KEYS.portfolio) || [],
  saveActions: (items: ActionItem[]) => save(KEYS.actions, items),
  loadActions: () => load<ActionItem[]>(KEYS.actions) || [],
  saveCoupleEnabled: (v: boolean) => save(KEYS.coupleEnabled, v),
  loadCoupleEnabled: () => load<boolean>(KEYS.coupleEnabled) || false,
};
