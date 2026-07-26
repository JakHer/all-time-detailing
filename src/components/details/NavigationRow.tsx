import { ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';

type NavigationRowProps = {
  onClick: () => void;
  title: ReactNode;
  description?: ReactNode;
  leading?: ReactNode;
  trailing?: ReactNode;
  className?: string;
  ariaLabel?: string;
};

export const NavigationRow = ({
  onClick,
  title,
  description,
  leading,
  trailing,
  className = '',
  ariaLabel,
}: NavigationRowProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-label={ariaLabel}
      className={`flex w-full min-w-0 items-center justify-between gap-3 rounded-lg border border-ink/8 bg-paper px-3.5 py-3 text-left transition hover:border-ink/14 hover:bg-ink/8 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 ${className}`}
    >
      {leading ? (
        <div className="shrink-0 text-sm font-semibold tracking-[-0.03em] text-ink">
          {leading}
        </div>
      ) : null}
      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-ink">{title}</p>
        {description ? (
          <div className="mt-1 min-w-0 truncate text-xs text-stone-500">
            {description}
          </div>
        ) : null}
      </div>
      {trailing ? (
        <div className="min-w-0 shrink-0 text-right text-xs text-stone-500">
          {trailing}
        </div>
      ) : null}
      <ChevronRight className="h-4.5 w-4.5 shrink-0 text-stone-500" />
    </button>
  );
};
