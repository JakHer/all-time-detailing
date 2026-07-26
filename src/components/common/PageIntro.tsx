import { useEffect, useMemo, useState, type ReactNode } from 'react';

type PageIntroProps = {
  eyebrow: string;
  title: string;
  description?: string;
  summary?: {
    label: string;
    value: string;
  };
  action?: ReactNode;
};

type ParsedMetricValue = {
  parts: Array<
    | { type: 'text'; value: string }
    | {
        type: 'number';
        numericValue: number;
        decimals: number;
      }
  >;
  hasNumericParts: boolean;
};

export const PageIntro = ({
  eyebrow,
  title,
  description,
  summary,
  action,
}: PageIntroProps) => {
  return (
    <section className="w-full max-w-full overflow-hidden rounded-lg border border-ink/10 bg-paper p-5 shadow-[0_1px_2px_rgba(31,41,51,0.08)] lg:px-7 lg:py-6">
      <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-center lg:gap-8">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-400 sm:text-xs">
            {eyebrow}
          </p>
          <h2 className="mt-2 max-w-3xl text-3xl font-semibold leading-tight tracking-[-0.04em] text-ink sm:text-4xl">
            {title}
          </h2>
          {description ? (
            <p className="mt-3 max-w-3xl text-sm leading-6 text-stone-600 sm:mt-5 sm:text-base sm:leading-8 xl:min-h-16">
              {description}
            </p>
          ) : null}
        </div>

        <div className="flex flex-col gap-3 sm:items-end">
          {action ? <div className="flex sm:justify-end">{action}</div> : null}
          {summary ? (
            <article className="flex min-h-24 min-w-37 shrink-0 flex-col justify-between rounded-lg border border-ink/8 bg-paper px-3.5 py-3 shadow-[inset_0_1px_0_rgba(255,255,255,0.04)] sm:min-h-26 sm:min-w-42 sm:px-4 sm:py-4">
              <p className="text-[11px] uppercase tracking-[0.16em] text-stone-400 sm:text-xs sm:tracking-[0.18em]">
                {summary.label}
              </p>
              <p
                className="mt-1.5 truncate whitespace-nowrap text-xl font-semibold tracking-[-0.04em] text-ink sm:mt-2 sm:text-2xl"
                title={summary.value}
              >
                <AnimatedMetricValue value={summary.value} />
              </p>
            </article>
          ) : null}
        </div>
      </div>
    </section>
  );
};

const AnimatedMetricValue = ({ value }: { value: string }) => {
  const parsedValue = useMemo(() => parseMetricValue(value), [value]);
  const [progress, setProgress] = useState(parsedValue.hasNumericParts ? 0 : 1);

  useEffect(() => {
    if (!parsedValue.hasNumericParts) {
      setProgress(1);
      return;
    }

    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setProgress(1);
      return;
    }

    setProgress(0);

    const duration = 900;
    const start = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const elapsed = now - start;
      const nextProgress = Math.min(elapsed / duration, 1);
      const easedProgress = 1 - Math.pow(1 - nextProgress, 3);

      setProgress(easedProgress);

      if (nextProgress < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);

    return () => {
      window.cancelAnimationFrame(frameId);
    };
  }, [parsedValue]);

  if (!parsedValue.hasNumericParts) {
    return value;
  }

  return parsedValue.parts
    .map((part) => {
      if (part.type === 'text') {
        return part.value;
      }

      return formatAnimatedNumber(part.numericValue * progress, part.decimals);
    })
    .join('');
};

const parseMetricValue = (value: string): ParsedMetricValue => {
  const numberPattern = /\d(?:[\d\s,.]*\d)?|\d/g;
  const parts: ParsedMetricValue['parts'] = [];
  let currentIndex = 0;

  for (const match of value.matchAll(numberPattern)) {
    const raw = match[0];
    const matchIndex = match.index ?? 0;

    if (matchIndex > currentIndex) {
      parts.push({
        type: 'text',
        value: value.slice(currentIndex, matchIndex),
      });
    }

    const normalized = raw.replace(/\s/g, '').replace(',', '.');
    const numericValue = Number.parseFloat(normalized);

    if (Number.isNaN(numericValue)) {
      parts.push({ type: 'text', value: raw });
    } else {
      const decimalPart = normalized.split('.')[1];

      parts.push({
        type: 'number',
        numericValue,
        decimals: decimalPart?.length ?? 0,
      });
    }

    currentIndex = matchIndex + raw.length;
  }

  if (currentIndex < value.length) {
    parts.push({
      type: 'text',
      value: value.slice(currentIndex),
    });
  }

  return {
    parts,
    hasNumericParts: parts.some((part) => part.type === 'number'),
  };
};

const formatAnimatedNumber = (value: number, decimals: number) => {
  return new Intl.NumberFormat('pl-PL', {
    minimumFractionDigits: decimals,
    maximumFractionDigits: decimals,
  }).format(value);
};
