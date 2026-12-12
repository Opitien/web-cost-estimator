import type { ReactNode } from 'react';
import { motion } from 'framer-motion';
import { Check } from 'lucide-react';
export function QuestionCard({
  index,
  question,
  helper,
  children,
  id,
}: {
  index: number;
  question: string;
  helper: string;
  children: ReactNode;
  id: string;
}) {
  return (
    <motion.section
      id={id}
      aria-labelledby={`${id}-title`}
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, delay: index * 0.06, ease: 'easeOut' }}
      className="rounded-card border border-ink/[0.08] bg-white p-6 sm:p-8"
    >
      <div className="flex items-baseline gap-4">
        <span className="font-num text-sm font-semibold text-ink/35">
          {String(index + 1).padStart(2, '0')}
        </span>
        <div>
          <h2 id={`${id}-title`} className="text-lg font-semibold leading-snug tracking-[-0.01em]">
            {question}
          </h2>
          <p className="mt-1 text-sm text-ink/55">{helper}</p>
        </div>
      </div>
      <div className="mt-5">{children}</div>
    </motion.section>
  );
}

export function ChoiceCard({
  selected,
  onSelect,
  label,
  description,
  icon,
}: {
  selected: boolean;
  onSelect: () => void;
  label: string;
  description: string;
  icon?: ReactNode;
}) {
  return (
    <button
      type="button"
      role="radio"
      aria-checked={selected}
      onClick={onSelect}
      onKeyDown={(e) => {
        if (e.key !== 'ArrowRight' && e.key !== 'ArrowDown' && e.key !== 'ArrowLeft' && e.key !== 'ArrowUp') return;
        e.preventDefault();
        const radios = Array.from(
          e.currentTarget.closest('[role="radiogroup"]')?.querySelectorAll<HTMLButtonElement>('[role="radio"]') ?? [],
        );
        if (radios.length < 2) return;
        const i = radios.indexOf(e.currentTarget);
        const step = e.key === 'ArrowRight' || e.key === 'ArrowDown' ? 1 : -1;
        const next = radios[(i + step + radios.length) % radios.length];
        next.focus();
        next.click();
      }}
      className={`relative flex w-full items-center gap-3 rounded-2xl border px-5 py-4 text-left transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        selected
          ? 'border-ink bg-white shadow-[0_2px_12px_rgba(20,17,15,0.08)] scale-[1.01]'
          : 'border-ink/[0.12] hover:border-ink/40'
      }`}
    >
      {icon && <span className="text-ink/70">{icon}</span>}
      <span>
        <span className="block font-semibold">{label}</span>
        <span className="block text-sm text-ink/55">{description}</span>
      </span>
      {selected && (
        <span className="ml-auto flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-ink text-cream">
          <Check size={14} strokeWidth={3} aria-hidden />
        </span>
      )}
    </button>
  );
}

export function Chip({
  selected,
  onToggle,
  label,
}: {
  selected: boolean;
  onToggle: () => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={selected}
      onClick={onToggle}
      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-sm font-medium transition-all duration-150 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${
        selected
          ? 'border-ink bg-ink text-cream scale-[1.02]'
          : 'border-ink/[0.12] bg-white text-ink hover:border-ink/40'
      }`}
    >
      {selected && <Check size={14} strokeWidth={3} aria-hidden />}
      {label}
    </button>
  );
}
