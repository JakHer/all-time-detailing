import type { ReactNode } from 'react';

type DetailSummaryChipProps = {
  label: string;
  value: string;
  accent?: ReactNode;
};

export const DetailSummaryChip = ({
  label,
  value,
  accent,
}: DetailSummaryChipProps) => {
  return (
    <div className="inline-flex min-w-0 items-center gap-2 rounded-full border border-ink/10 bg-paper px-3 py-1.5 text-xs text-stone-700">
      {accent}
      <span className="text-stone-600">{label}:</span>
      <span className="truncate font-semibold text-ink">{value}</span>
    </div>
  );
};
