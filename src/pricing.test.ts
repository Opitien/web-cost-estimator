import { describe, expect, it } from 'vitest';
import {
  calculateEstimate,
  formatMoney,
  defaultAnswers,
  questionIndex,
  type Answers,
} from './pricing';

const landing = (over: Partial<Answers> = {}): Answers => ({
  ...defaultAnswers,
  siteType: 'landing',
  ...over,
});

const multi = (over: Partial<Answers> = {}): Answers => ({
  ...defaultAnswers,
  siteType: 'multi',
  ...over,
});

describe('questionIndex', () => {
  it('numbers visible cards 01 to 06 with all questions shown', () => {
    const slots = [0, 1, 2, 3, 4, 5];
    expect(slots.map((s) => questionIndex(s, true))).toEqual([0, 1, 2, 3, 4, 5]);
  });

  it('compacts to 01 to 05 when the page-count question is hidden', () => {
    expect(
      [0, 2, 3, 4, 5].map((s) => questionIndex(s, false)),
    ).toEqual([0, 1, 2, 3, 4]);
  });
});

describe('calculateEstimate', () => {
  it('returns null when nothing is answered', () => {
    expect(calculateEstimate(defaultAnswers)).toBeNull();
  });

  it('prices a landing page', () => {
    const e = calculateEstimate(landing())!;
    expect(e.low).toBe(1000);
    expect(e.high).toBe(1250);
    expect(e.timeWeeks).toBe('1 to 2 weeks');
  });

  it('prices a multi-page site at base up to 3 pages', () => {
    const e = calculateEstimate(multi({ pageCount: 3 }))!;
    expect(e.low).toBe(1200);
    expect(e.high).toBe(1500);
    expect(e.timeWeeks).toBe('2 to 4 weeks');
  });

  it('adds per-page cost above 3 pages', () => {
    const e = calculateEstimate(multi({ pageCount: 5 }))!;
    // 1200 + 2*150 = 1500
    expect(e.low).toBe(1500);
    expect(e.high).toBe(1900);
  });

  it('caps the stepper at 12 pages', () => {
    const e = calculateEstimate(multi({ pageCount: 12 }))!;
    // 1200 + 9*150 = 2550
    expect(e.low).toBe(2550);
  });

  it('adds copy help: 200 for landing page', () => {
    const e = calculateEstimate(landing({ copy: 'help' }))!;
    expect(e.low).toBe(1200);
  });

  it('adds copy help: 60 per page for multi-page', () => {
    const e = calculateEstimate(multi({ pageCount: 5, copy: 'help' }))!;
    // 1500 + 5*60 = 1800
    expect(e.low).toBe(1800);
  });

  it('adds 30% of base for design-it-for-me (landing)', () => {
    const e = calculateEstimate(landing({ design: 'design-for-me' }))!;
    // 1000 + 300 = 1300
    expect(e.low).toBe(1300);
  });

  it('adds 30% of base for design-it-for-me (multi)', () => {
    const e = calculateEstimate(multi({ pageCount: 3, design: 'design-for-me' }))!;
    // 1200 + 360 = 1560 -> rounds to 1550
    expect(e.low).toBe(1550);
  });

  it('prices each extra', () => {
    const cases: Array<[keyof Answers['extras'], number]> = [
      ['animation', 300],
      ['blog', 400],
      ['contactForm', 100],
      ['booking', 250],
      ['analytics', 150],
    ];
    for (const [key, amount] of cases) {
      const e = calculateEstimate(
        landing({ extras: { ...defaultAnswers.extras, [key]: true } }),
      )!;
      expect(e.low).toBe(1000 + amount);
    }
  });

  it('adds 25% of base for multiple languages', () => {
    const e = calculateEstimate(
      landing({ extras: { ...defaultAnswers.extras, languages: true } }),
    )!;
    expect(e.low).toBe(1250);
  });

  it('adds 25% rush fee on the total', () => {
    const e = calculateEstimate(landing({ timeline: 'urgent' }))!;
    // 1000 * 1.25 = 1250
    expect(e.low).toBe(1250);
    expect(e.high).toBe(1550);
    expect(e.timeWeeks).toBe('under 2 weeks, by agreement');
  });

  it('shows the as-fast-as-possible wording for large urgent jobs', () => {
    const bigSite = calculateEstimate(multi({ pageCount: 6, timeline: 'urgent' }))!;
    expect(bigSite.timeWeeks).toBe('as fast as possible, by agreement');

    const withBlog = calculateEstimate(
      multi({ extras: { ...defaultAnswers.extras, blog: true }, timeline: 'urgent' }),
    )!;
    expect(withBlog.timeWeeks).toBe('as fast as possible, by agreement');

    const withLangs = calculateEstimate(
      landing({ extras: { ...defaultAnswers.extras, languages: true }, timeline: 'urgent' }),
    )!;
    expect(withLangs.timeWeeks).toBe('as fast as possible, by agreement');
  });

  it('keeps the under-2-weeks wording for small urgent jobs', () => {
    const smallSite = calculateEstimate(multi({ pageCount: 5, timeline: 'urgent' }))!;
    expect(smallSite.timeWeeks).toBe('under 2 weeks, by agreement');
  });

  it('rush fee applies after all other items', () => {
    const e = calculateEstimate(
      multi({
        pageCount: 5,
        copy: 'help',
        design: 'design-for-me',
        timeline: 'urgent',
      }),
    )!;
    // base 1500 + copy 300 + design 450 = 2250; rush +562.5 -> 2812.5 -> rounds to 2800
    expect(e.low).toBe(2800);
  });

  it('adds one week for blog or languages on non-urgent timelines', () => {
    const withBlog = calculateEstimate(
      multi({ extras: { ...defaultAnswers.extras, blog: true } }),
    )!;
    expect(withBlog.timeWeeks).toBe('3 to 5 weeks');

    const withLangs = calculateEstimate(
      landing({ extras: { ...defaultAnswers.extras, languages: true } }),
    )!;
    expect(withLangs.timeWeeks).toBe('2 to 3 weeks');
  });

  it('does not add a week when urgent', () => {
    const e = calculateEstimate(
      landing({ extras: { ...defaultAnswers.extras, blog: true }, timeline: 'urgent' }),
    )!;
    expect(e.timeWeeks).toBe('as fast as possible, by agreement');
  });

  it('no rush and standard do not change the total', () => {
    const base = calculateEstimate(landing())!;
    expect(calculateEstimate(landing({ timeline: 'no-rush' }))!.low).toBe(base.low);
    expect(calculateEstimate(landing({ timeline: 'standard' }))!.low).toBe(base.low);
  });

  it('builds an included list from the answers', () => {
    const e = calculateEstimate(
      multi({
        pageCount: 5,
        copy: 'help',
        extras: { ...defaultAnswers.extras, contactForm: true },
      }),
    )!;
    expect(e.included).toContain('5 pages, designed and built');
    expect(e.included).toContain('Help writing your copy');
    expect(e.included).toContain('Contact form that emails you');
  });

  it('produces a line-by-line breakdown', () => {
    const e = calculateEstimate(
      multi({
        pageCount: 5,
        design: 'design-for-me',
        timeline: 'urgent',
      }),
    )!;
    const labels = e.breakdown.map((b) => b.label);
    expect(labels).toEqual(['5-page site', 'Custom design', 'Urgent timeline']);
    // breakdown sums to the exact total, which then gets rounded to the range
    expect(e.total).toBe(e.breakdown.reduce((s, b) => s + b.amount, 0));
    expect(e.low).toBe(Math.round(e.total / 50) * 50);
  });
});

describe('formatMoney', () => {
  it('shows a leading dollar sign and thousands separators', () => {
    expect(formatMoney(1500)).toBe('$1,500');
    expect(formatMoney(950)).toBe('$950');
    expect(formatMoney(12345)).toBe('$12,345');
  });

  it('formats an estimate range and a breakdown amount with a dollar sign', () => {
    const e = calculateEstimate(multi({ pageCount: 5, timeline: 'standard' }));
    expect(e).not.toBeNull();
    expect(formatMoney(e!.low).startsWith('$')).toBe(true);
    expect(formatMoney(e!.breakdown[0].amount).startsWith('$')).toBe(true);
  });
});
