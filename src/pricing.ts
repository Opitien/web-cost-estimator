export type SiteType = 'landing' | 'multi';
export type CopyOption = 'ready' | 'help';
export type DesignOption = 'figma' | 'design-for-me';
export type TimelineOption = 'no-rush' | 'standard' | 'urgent';

export type Extras = {
  animation: boolean;
  blog: boolean;
  contactForm: boolean;
  booking: boolean;
  analytics: boolean;
  languages: boolean;
};

export type Answers = {
  siteType: SiteType | null;
  pageCount: number;
  copy: CopyOption | null;
  design: DesignOption | null;
  extras: Extras;
  timeline: TimelineOption | null;
};

export const pricingConfig = {
  landingBase: 1000,
  multiBase: 1200,
  multiPerPageAbove3: 150,
  copyHelpLanding: 200,
  copyHelpPerPage: 60,
  designForMePct: 0.3,
  languagesPct: 0.25,
  urgentPct: 0.25,
  extras: {
    animation: 300,
    blog: 400,
    contactForm: 100,
    booking: 250,
    analytics: 150,
  },
  rangeMultiplier: 1.25,
  roundTo: 50,
} as const;

export const defaultAnswers: Answers = {
  siteType: null,
  pageCount: 5,
  copy: null,
  design: null,
  extras: {
    animation: false,
    blog: false,
    contactForm: false,
    booking: false,
    analytics: false,
    languages: false,
  },
  timeline: null,
};

export type BreakdownItem = { label: string; amount: number };

export type Estimate = {
  low: number;
  high: number;
  total: number;
  timeWeeks: string;
  breakdown: BreakdownItem[];
  included: string[];
};

export const isEmpty = (a: Answers): boolean =>
  a.siteType === null && a.copy === null && a.design === null && a.timeline === null;

const round50 = (n: number): number => Math.round(n / pricingConfig.roundTo) * pricingConfig.roundTo;

export function calculateEstimate(a: Answers): Estimate | null {
  if (isEmpty(a)) return null;

  const breakdown: BreakdownItem[] = [];
  const included: string[] = [];
  let base: number;
  let pages: number | null = null;

  if (a.siteType === 'landing') {
    base = pricingConfig.landingBase;
    breakdown.push({ label: 'Landing page', amount: base });
    included.push('One-page site that explains and converts');
  } else {
    pages = a.pageCount;
    base = pricingConfig.multiBase + pricingConfig.multiPerPageAbove3 * Math.max(0, pages - 3);
    breakdown.push({
      label: `${pages}-page site`,
      amount: base,
    });
    included.push(`${pages} pages, designed and built`);
  }

  if (a.copy === 'help') {
    const amount =
      a.siteType === 'landing'
        ? pricingConfig.copyHelpLanding
        : pricingConfig.copyHelpPerPage * (pages ?? 0);
    breakdown.push({ label: 'Copywriting help', amount });
    included.push('Help writing your copy');
  }

  if (a.design === 'design-for-me') {
    const amount = Math.round(base * pricingConfig.designForMePct);
    breakdown.push({ label: 'Custom design', amount });
  }

  const extrasList: Array<[Exclude<keyof Extras, 'languages'>, string, string]> = [
    ['animation', 'Scroll animation and motion', 'Scroll animation and motion'],
    ['blog', 'Blog or CMS', 'Blog or CMS so you can publish updates'],
    ['contactForm', 'Contact form with email', 'Contact form that emails you'],
    ['booking', 'Booking or calendar', 'Booking or calendar for appointments'],
    ['analytics', 'Analytics and SEO setup', 'Analytics and SEO setup'],
  ];

  for (const [key, label, plain] of extrasList) {
    if (a.extras[key]) {
      breakdown.push({ label, amount: pricingConfig.extras[key] });
      included.push(plain);
    }
  }

  if (a.extras.languages) {
    const amount = Math.round(base * pricingConfig.languagesPct);
    breakdown.push({ label: 'Multiple languages', amount });
    included.push('Multiple languages');
  }

  let total = breakdown.reduce((sum, item) => sum + item.amount, 0);

  if (a.timeline === 'urgent') {
    const rush = Math.round(total * pricingConfig.urgentPct);
    breakdown.push({ label: 'Urgent timeline', amount: rush });
    total += rush;
  }

  const low = round50(total);
  const high = round50(total * pricingConfig.rangeMultiplier);

  let timeWeeks: string;
  if (a.timeline === 'urgent') {
    const bigJob = (pages ?? 0) > 5 || a.extras.blog || a.extras.languages;
    timeWeeks = bigJob
      ? 'as fast as possible, by agreement'
      : 'under 2 weeks, by agreement';
  } else if (a.siteType === 'landing') {
    timeWeeks = '1 to 2 weeks';
  } else {
    timeWeeks = '2 to 4 weeks';
  }
  if (a.timeline !== 'urgent' && (a.extras.blog || a.extras.languages)) {
    timeWeeks = addWeek(timeWeeks);
  }

  return { low, high, total, timeWeeks, breakdown, included };
}

function addWeek(weeks: string): string {
  return weeks.replace(/(\d+) to (\d+) weeks/, (_, lo: string, hi: string) => {
    const l = parseInt(lo, 10) + 1;
    const h = parseInt(hi, 10) + 1;
    return `${l} to ${h} weeks`;
  });
}

export function formatMoney(n: number): string {
  // Built by concatenation: a template literal starting with "$$" is easy to mangle in tooling.
  return '$' + n.toLocaleString('en-US');
}

// Maps a card's fixed slot (0 = site type, 1 = page count, 2..5) to its
// visible position, so numbers stay 01..N with no gap when pages is hidden.
export function questionIndex(slot: number, isMulti: boolean): number {
  return isMulti || slot < 1 ? slot : slot - 1;
}
