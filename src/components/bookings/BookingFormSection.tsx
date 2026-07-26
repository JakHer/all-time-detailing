import { Check, ChevronDown, type LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

type BookingFormSectionProps = {
  step: number;
  title: string;
  icon: LucideIcon;
  isOpen: boolean;
  isComplete: boolean;
  incompleteLabel?: string;
  onToggle: () => void;
  children: ReactNode;
  action?: ReactNode;
};

export const BookingFormSection = ({
  step,
  title,
  icon: Icon,
  isOpen,
  isComplete,
  incompleteLabel = 'Do uzupelnienia',
  onToggle,
  children,
  action,
}: BookingFormSectionProps) => {
  return (
    <section className="overflow-hidden rounded-lg border border-ink/10 bg-paper">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={isOpen}
        className="flex w-full items-center gap-3 px-4 py-3 text-left transition hover:bg-ink/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-inset"
      >
        <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-md border border-accent-200 bg-accent-50 text-accent-700">
          <Icon className="h-4 w-4" />
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
            Krok {step}
          </span>
          <span className="mt-0.5 block truncate text-sm font-semibold text-ink">
            {title}
          </span>
        </span>
        <span
          className={`hidden items-center gap-1.5 text-xs font-medium sm:inline-flex ${
            isComplete ? 'text-emerald-700' : 'text-stone-500'
          }`}
        >
          {isComplete ? <Check className="h-3.5 w-3.5" /> : null}
          {isComplete ? 'Gotowe' : incompleteLabel}
        </span>
        <ChevronDown
          className={`h-4 w-4 shrink-0 text-stone-500 transition ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>
      {isOpen ? (
        <div className="border-t border-ink/8 p-4">
          {children}
          {action ? (
            <div className="mt-3 flex justify-end border-t border-ink/8 pt-3">
              {action}
            </div>
          ) : null}
        </div>
      ) : null}
    </section>
  );
};
