import { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ChevronDown, Copy, Check, RotateCcw } from 'lucide-react';
import { formatMoney, type Estimate } from '../pricing';

function useCountUp(target: number, enabled: boolean): number {
  const [value, setValue] = useState(target);
  const fromRef = useRef(target);
  const rafRef = useRef<number>(0);

  useEffect(() => {
    if (!enabled) {
      setValue(target);
      fromRef.current = target;
      return;
    }
    const from = fromRef.current;
    if (from === target) return;
    const start = performance.now();
    const duration = 400;
    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setValue(Math.round(from + (target - from) * eased));
      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        fromRef.current = target;
      }
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafRef.current);
  }, [target, enabled]);

  return enabled ? value : target;
}

function buildSummary(estimate: Estimate, pagesLabel: string): string {
  const lines = [
    'WEBSITE ESTIMATE',
    '',
    `Price range: ${formatMoney(estimate.low)} - ${formatMoney(estimate.high)}`,
    `Estimated time: ${estimate.timeWeeks}`,
    '',
    "What's included:",
    ...estimate.included.map((line) => `- ${line}`),
    '',
    'Breakdown:',
    ...estimate.breakdown.map((b) => `- ${b.label}: ${formatMoney(b.amount)}`),
    '',
    `Scope: ${pagesLabel}`,
    'A rough guide, not a quote. Final price depends on scope.',
  ];
  return lines.join('\n');
}

export function ResultPanel({
  estimate,
  pagesLabel,
  onStartOver,
}: {
  estimate: Estimate | null;
  pagesLabel: string;
  onStartOver: () => void;
}) {
  const reducedMotion = useReducedMotion();
  const low = useCountUp(estimate?.low ?? 0, !reducedMotion);
  const high = useCountUp(estimate?.high ?? 0, !reducedMotion);
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);
  const copyTimer = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => () => clearTimeout(copyTimer.current), []);

  if (!estimate) {
    return (
      <div className="rounded-card border border-ink/[0.08] bg-white p-8">
        <p className="small-label">Your estimate</p>
        <p className="mt-4 font-serif italic text-2xl text-accent">Answer a few questions first.</p>
        <p className="mt-2 text-sm text-ink/55">
          Your price range and scope will appear here as you answer.
        </p>
      </div>
    );
  }

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(buildSummary(estimate, pagesLabel));
      setCopied(true);
      clearTimeout(copyTimer.current);
      copyTimer.current = setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="rounded-card bg-forest p-8 text-ivory shadow-[0_24px_60px_-20px_rgba(11,46,36,0.5)]">
      <p className="small-label">Your estimate</p>

      <p aria-live="polite" className="font-num mt-4 text-4xl font-semibold tracking-[-0.02em] text-gold sm:text-5xl">
        {formatMoney(low)} – {formatMoney(high)}
      </p>

      <p className="mt-3 text-ivory/80">
        Estimated time:{' '}
        <span className="font-semibold text-ivory">{estimate.timeWeeks}</span>
      </p>

      <div className="mt-6 border-t border-ivory/15 pt-6">
        <h3 className="small-label">What's included</h3>
        <ul className="mt-3 space-y-2">
          {estimate.included.map((line) => (
            <li key={line} className="flex gap-2.5 text-sm leading-relaxed text-ivory/90">
              <span aria-hidden className="mt-[7px] h-1.5 w-1.5 shrink-0 rounded-full bg-gold" />
              {line}
            </li>
          ))}
        </ul>
      </div>

      <div className="mt-6 border-t border-ivory/15 pt-6">
        <button
          type="button"
          onClick={() => setExpanded((e) => !e)}
          aria-expanded={expanded}
          aria-controls="breakdown"
          className="flex w-full items-center justify-between text-sm font-semibold text-ivory focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          Line-by-line breakdown
          <ChevronDown
            size={16}
            aria-hidden
            className={`transition-transform duration-200 ${expanded ? 'rotate-180' : ''}`}
          />
        </button>
        <AnimatePresence initial={false}>
          {expanded && (
            <motion.ul
              id="breakdown"
              initial={reducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
              animate={reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
              exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
              transition={{ duration: 0.25, ease: 'easeOut' }}
              className="overflow-hidden"
            >
              <div className="mt-3 space-y-2">
                {estimate.breakdown.map((b) => (
                  <div key={b.label} className="flex items-baseline justify-between gap-4 text-sm">
                    <span className="text-ivory/80">{b.label}</span>
                    <span className="font-num font-medium text-ivory">{formatMoney(b.amount)}</span>
                  </div>
                ))}
                <div className="flex items-baseline justify-between gap-4 border-t border-ivory/15 pt-2 text-sm font-semibold">
                  <span>Total</span>
                  <span className="font-num text-gold">{formatMoney(estimate.total)}</span>
                </div>
                <p className="text-xs text-ivory/50">Range rounded to the nearest $50</p>
              </div>
            </motion.ul>
          )}
        </AnimatePresence>
      </div>

      <div className="mt-8 flex flex-col gap-3">
        <a
          href="https://contra.com/opitiene"
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex w-full items-center justify-center rounded-full bg-ivory px-6 py-3 text-sm font-semibold text-ink transition-transform duration-150 hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
        >
          Get a real quote
        </a>
        <div className="flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            onClick={copy}
            className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-gold px-6 py-3 text-sm font-semibold text-forest transition-transform duration-150 hover:scale-[1.02] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            {copied ? <Check size={16} aria-hidden /> : <Copy size={16} aria-hidden />}
            {copied ? 'Copied' : 'Copy summary'}
          </button>
          <button
            type="button"
            onClick={onStartOver}
            className="inline-flex items-center justify-center gap-2 rounded-full border border-ivory/25 px-6 py-3 text-sm font-semibold text-ivory transition-colors duration-150 hover:border-ivory/60 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
          >
            <RotateCcw size={16} aria-hidden />
            Start over
          </button>
        </div>
      </div>

      <p className="mt-6 text-xs leading-relaxed text-ivory/50">
        A rough guide, not a quote. Final price depends on scope.
      </p>
    </div>
  );
}
