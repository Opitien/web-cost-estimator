# Project memory

## Product intent & audience

- Single-page "Website Cost Estimator" for startup founders: rough website price range + scope in under a minute.
- Six questions: need (landing vs multi-page), page count (3–12, default 5), copy source, design source, extras (6 multi-select chips), timeline.
- Fully client-side: no backend, no database, no sign-in. Answers persist via localStorage; "Start over" resets.
- Output: price range (low = total rounded to 50; high = total × 1.25 rounded to 50), delivery estimate in weeks, plain-language "what's included" list, expandable line-by-line breakdown, copy-to-clipboard summary.

## Brand personality & voice

- Founder-friendly, candid, non-salesy: "rough guide, not a quote" disclaimer in muted text.
- Headline pairing: "What will your website / actually cost?" — confident opener plus serif-italic accent line.

## Visual design & UX direction

- Palette: cream #f4f1ea bg, ink #14110f text, muted rgba(20,17,15,0.55), accent blue #0059b3, white cards with 1px rgba(20,17,15,0.08) border; result panel deep forest #0b2e24 with ivory #faf7f0 text and gold #f5b544 price.
- Fonts: "Inter Tight" 500/600 everywhere; "Instrument Serif" italic reserved for accent lines only.
- Headline: two lines — Inter Tight 600, -0.04em, line-height 1.0; second line serif italic, slightly larger, accent color.
- Small labels: uppercase, 12px, 0.14em letter-spacing; on the dark result panel they use ivory at 60% opacity, rgba(250,247,240,0.6), for contrast.
- Radius 20px cards, 999px buttons/chips; soft shadow only on result panel; tabular figures for prices.
- Layout: desktop two columns (~58/42) with sticky right result panel; mobile one column with fixed bottom price bar — price range left-aligned with "YOUR ESTIMATE" label stacked above it (nothing right-aligned that can be covered); page has 56px bottom padding so the last card clears the bar. Max content width 1120px, responsive from 360px, no horizontal scroll.
- Question cards display visible-position numbers (01, 02, …): when the "How many pages?" question is hidden, numbering compacts to 01–05 with no gap.
- Breakdown shows Total as the exact sum of lines, with a muted line beneath: "Range rounded to the nearest $50".
- No gradients, emojis, stock illustrations, or purple.
- Interaction: selected options get ink border + check icon + subtle scale; staggered fade/rise card entrances (60ms); Q02 stepper slides open/closed; price counts up ~400ms ease-out. Arrow keys (left/right, up/down) move between options within a radio group, selecting and wrapping around ends. All motion disabled under prefers-reduced-motion.
- Accessibility: keyboard accessible, visible focus rings, proper labels/aria attributes.

## Decisions, constraints & rationale

- Stack: Vite + React + TypeScript + Tailwind; lucide-react for icons; framer-motion for motion; no other UI libraries. Use `@/` path alias (maps to `src/`).
- All pricing numbers centralized in `src/pricing.ts` as a typed config; calculation is a pure function.
- 20 Vitest unit tests pass; typecheck clean; production build succeeds.
- Percentage-based extras (design-it-for-me +30%, multi-language +25%, urgent +25%) are applied to base/total, not added to the flat extras map.
- External CTA to https://contra.com/opitiene appears in two places (opens new tab): slim footer under the questions — muted "Built by Opitien Edison" left, accent-blue text link "Get a real quote" right; and result panel — primary button "Get a real quote" (ivory bg, ink text) above "Copy summary" and "Start over".
- Page metadata: title "Website Cost Estimator", meta description, simple favicon.

## Open questions & assumptions

- Pricing values are starting defaults; likely to be tuned — keep them editable in one place.
- Delivery wording: urgent small jobs say "under 2 weeks, by agreement"; urgent large jobs (multi-page >5 pages, or Blog/CMS/Multiple languages extras) say "as fast as possible, by agreement". Exact thresholds may need client confirmation.
- Clipboard summary format is plain text; no defined template beyond "clean summary of scope and range."
- Contra link is the author's real-quote funnel; unclear whether it should carry UTM/referral params later.