import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import {
  Calendar,
  FileText,
  Gauge,
  Languages,
  Layout,
  Layers,
  Megaphone,
  Minus,
  Palette,
  PenLine,
  Plus,
  Timer,
} from 'lucide-react';
import {
  calculateEstimate,
  defaultAnswers,
  formatMoney,
  questionIndex,
  type Answers,
  type TimelineOption,
} from './pricing';
import { Chip, ChoiceCard, QuestionCard } from './components/QuestionCard';
import { ResultPanel } from './components/ResultPanel';

const STORAGE_KEY = 'wce-answers-v1';

function loadAnswers(): Answers {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return defaultAnswers;
    const parsed = JSON.parse(raw) as Partial<Answers>;
    return {
      ...defaultAnswers,
      ...parsed,
      extras: { ...defaultAnswers.extras, ...(parsed.extras ?? {}) },
    };
  } catch {
    return defaultAnswers;
  }
}

const extraChips = [
  { key: 'animation', label: 'Scroll animation and motion', icon: Gauge },
  { key: 'blog', label: 'Blog or CMS', icon: PenLine },
  { key: 'contactForm', label: 'Contact form with email', icon: Megaphone },
  { key: 'booking', label: 'Booking or calendar', icon: Calendar },
  { key: 'analytics', label: 'Analytics and SEO setup', icon: FileText },
  { key: 'languages', label: 'Multiple languages', icon: Languages },
] as const;

export default function App() {
  const [answers, setAnswers] = useState<Answers>(loadAnswers);
  const [mobileOpen, setMobileOpen] = useState(false);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(answers));
    } catch {
      // storage unavailable (private mode): estimation still works, just no memory
    }
  }, [answers]);

  const set = (patch: Partial<Answers>) => setAnswers((a) => ({ ...a, ...patch }));
  const setExtra = (key: string, value: boolean) =>
    setAnswers((a) => ({ ...a, extras: { ...a.extras, [key]: value } }));

  const estimate = calculateEstimate(answers);
  const isMulti = answers.siteType === 'multi';
  const pagesLabel = isMulti ? `${answers.pageCount}-page website` : 'Landing page';
  const q = (n: number) => questionIndex(n, isMulti);

  const startOver = () => {
    setAnswers({ ...defaultAnswers, pageCount: answers.pageCount });
    setMobileOpen(false);
    window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
  };

  return (
    <div className="min-h-screen pb-14 lg:pb-0">
      <div className="mx-auto max-w-[1120px] px-5 py-12 sm:px-8 sm:py-16 lg:py-20">
        <div className="grid gap-10 lg:grid-cols-[58fr_42fr] lg:gap-14">
          <div>
            <header>
              <p className="small-label">Website Cost Estimator</p>
              <h1 className="mt-5 text-4xl font-semibold leading-[1.0] tracking-[-0.04em] sm:text-5xl lg:text-[3.4rem]">
                What will your website
                <br />
                <span className="font-serif italic font-normal tracking-normal text-accent text-[1.06em]">
                  actually cost?
                </span>
              </h1>
              <p className="mt-5 max-w-md leading-relaxed text-ink/55">
                Answer six quick questions. Get a price range and a clear scope you can take to any
                developer.
              </p>
            </header>

            <div className="mt-10 space-y-5 sm:space-y-6">
              <QuestionCard index={q(0)} id="q1" question="What do you need?" helper="Pick the shape of your site.">
                <div role="radiogroup" aria-label="Site type" className="grid gap-3 sm:grid-cols-2">
                  <ChoiceCard
                    selected={answers.siteType === 'landing'}
                    onSelect={() => set({ siteType: 'landing' })}
                    label="Landing page"
                    description="One page that explains and converts"
                    icon={<Layout size={20} aria-hidden />}
                  />
                  <ChoiceCard
                    selected={answers.siteType === 'multi'}
                    onSelect={() => set({ siteType: 'multi' })}
                    label="Multi-page site"
                    description="Home, about, services, contact and more"
                    icon={<Layers size={20} aria-hidden />}
                  />
                </div>
              </QuestionCard>

              <AnimatePresence initial={false}>
                {isMulti && (
                  <motion.div
                    key="q2"
                    initial={reducedMotion ? { opacity: 1 } : { height: 0, opacity: 0 }}
                    animate={reducedMotion ? { opacity: 1 } : { height: 'auto', opacity: 1 }}
                    exit={reducedMotion ? { opacity: 0 } : { height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: 'easeOut' }}
                    className="overflow-hidden"
                  >
                    <QuestionCard
                      index={q(1)}
                      id="q2"
                      question="How many pages?"
                      helper="Count each separate page, including contact."
                    >
                      <div className="flex items-center gap-5">
                        <button
                          type="button"
                          onClick={() => set({ pageCount: Math.max(3, answers.pageCount - 1) })}
                          disabled={answers.pageCount <= 3}
                          aria-label="Fewer pages"
                          className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/[0.12] transition-colors hover:border-ink/40 disabled:opacity-30 disabled:hover:border-ink/[0.12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                          <Minus size={18} aria-hidden />
                        </button>
                        <output className="font-num w-16 text-center text-3xl font-semibold">
                          {answers.pageCount}
                        </output>
                        <button
                          type="button"
                          onClick={() => set({ pageCount: Math.min(12, answers.pageCount + 1) })}
                          disabled={answers.pageCount >= 12}
                          aria-label="More pages"
                          className="flex h-11 w-11 items-center justify-center rounded-full border border-ink/[0.12] transition-colors hover:border-ink/40 disabled:opacity-30 disabled:hover:border-ink/[0.12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
                        >
                          <Plus size={18} aria-hidden />
                        </button>
                        <span className="text-sm text-ink/55">pages (3 to 12)</span>
                      </div>
                    </QuestionCard>
                  </motion.div>
                )}
              </AnimatePresence>

              <QuestionCard index={q(2)} id="q3" question="Who writes the words?" helper="Copy is the text on each page.">
                <div role="radiogroup" aria-label="Copy" className="grid gap-3 sm:grid-cols-2">
                  <ChoiceCard
                    selected={answers.copy === 'ready'}
                    onSelect={() => set({ copy: 'ready' })}
                    label="I have the copy ready"
                    description="Final text for every page"
                    icon={<FileText size={20} aria-hidden />}
                  />
                  <ChoiceCard
                    selected={answers.copy === 'help'}
                    onSelect={() => set({ copy: 'help' })}
                    label="I need help with copy"
                    description="A writer drafts it with you"
                    icon={<PenLine size={20} aria-hidden />}
                  />
                </div>
              </QuestionCard>

              <QuestionCard index={q(3)} id="q4" question="Design" helper="Who decides how it looks?">
                <div role="radiogroup" aria-label="Design" className="grid gap-3 sm:grid-cols-2">
                  <ChoiceCard
                    selected={answers.design === 'figma'}
                    onSelect={() => set({ design: 'figma' })}
                    label="I have a design (Figma)"
                    description="Ready to build from"
                    icon={<Palette size={20} aria-hidden />}
                  />
                  <ChoiceCard
                    selected={answers.design === 'design-for-me'}
                    onSelect={() => set({ design: 'design-for-me' })}
                    label="Design it for me"
                    description="Designer creates the look"
                    icon={<Palette size={20} aria-hidden />}
                  />
                </div>
              </QuestionCard>

              <QuestionCard index={q(4)} id="q5" question="Extras" helper="Optional. Pick any that apply.">
                <div role="group" aria-label="Extras" className="flex flex-wrap gap-2.5">
                  {extraChips.map(({ key, label }) => (
                    <Chip
                      key={key}
                      label={label}
                      selected={answers.extras[key]}
                      onToggle={() => setExtra(key, !answers.extras[key])}
                    />
                  ))}
                </div>
              </QuestionCard>

              <QuestionCard index={q(5)} id="q6" question="When do you need it?" helper="Affects the price, not the quality.">
                <div role="radiogroup" aria-label="Timeline" className="grid gap-3 sm:grid-cols-3">
                  {(
                    [
                      ['no-rush', 'No rush', '4+ weeks'],
                      ['standard', 'Standard', '2 to 3 weeks'],
                      ['urgent', 'Urgent', 'under 2 weeks'],
                    ] as Array<[TimelineOption, string, string]>
                  ).map(([value, label, sub]) => (
                    <ChoiceCard
                      key={value}
                      selected={answers.timeline === value}
                      onSelect={() => set({ timeline: value })}
                      label={label}
                      description={sub}
                      icon={<Timer size={20} aria-hidden />}
                    />
                  ))}
                </div>
              </QuestionCard>
            </div>
          </div>

          <aside className="lg:relative">
            <div className="hidden lg:sticky lg:top-8 lg:block">
              <ResultPanel estimate={estimate} pagesLabel={pagesLabel} onStartOver={startOver} />
            </div>
          </aside>
        </div>

        <footer className="mt-16 flex flex-col gap-2 border-t border-ink/[0.08] pt-6 text-sm sm:flex-row sm:items-center sm:justify-between">
          <span className="text-ink/55">Built by Opitien Edison</span>
          <a
            href="https://contra.com/opitiene"
            target="_blank"
            rel="noopener noreferrer"
            className="font-semibold text-accent underline-offset-4 hover:underline focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
          >
            Get a real quote
          </a>
        </footer>
      </div>

      <div
        className="lg:hidden border-t border-ink/[0.08] bg-white fixed inset-x-0 bottom-0 z-10"
        style={{ boxShadow: '0 -8px 24px rgba(20,17,15,0.08)' }}
      >
        {mobileOpen && (
          <div className="max-h-[60vh] overflow-y-auto px-5 py-5">
            <ResultPanel estimate={estimate} pagesLabel={pagesLabel} onStartOver={startOver} />
          </div>
        )}
        <button
          type="button"
          onClick={() => setMobileOpen((o) => !o)}
          aria-expanded={mobileOpen}
          className="block w-full px-5 py-4 text-left focus-visible:outline focus-visible:outline-2 focus-visible:-outline-offset-2 focus-visible:outline-accent"
        >
          <span className="small-label block">{estimate ? 'Your estimate' : 'No estimate yet'}</span>
          <span className="font-num mt-1 block font-semibold tracking-[-0.02em] text-accent">
            {estimate ? `${formatMoney(estimate.low)} – ${formatMoney(estimate.high)}` : 'Answer questions'}
          </span>
        </button>
      </div>
    </div>
  );
}
