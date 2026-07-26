export const surfaceStyles = {
  entityList:
    'w-full max-w-full self-start overflow-hidden rounded-lg border border-ink/10 bg-paper p-4 shadow-[0_1px_2px_rgba(31,41,51,0.08)] sm:px-4 sm:py-3.5 xl:px-5 xl:py-4',
  detailPanel:
    'w-full max-w-full overflow-hidden rounded-lg border border-ink/10 bg-paper p-5 shadow-[0_1px_2px_rgba(31,41,51,0.08)]',
  emptyState:
    'flex min-h-72 items-center justify-center rounded-lg border border-dashed border-ink/10 bg-paper px-4 py-8 text-center text-sm leading-7 text-stone-600 sm:min-h-97.5',
  softMetric: 'rounded-lg border border-ink/8 bg-paper px-4 py-3',
};

export const textStyles = {
  eyebrowAccent:
    'text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-400',
  eyebrowMuted:
    'text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-400',
  listTitle: 'mt-0.5 text-[1.35rem] font-semibold tracking-[-0.04em] text-ink',
  listCount: 'text-xs text-stone-600',
  listLeading: 'truncate text-sm font-semibold tracking-[-0.03em] text-ink',
  listLeadingDesktop: 'text-base font-semibold tracking-[-0.03em] text-ink',
  entityTitle: 'truncate text-sm font-semibold text-ink',
  entityTitleMobile: 'truncate text-sm font-medium text-ink',
  entityMeta: 'mt-0.5 truncate text-xs text-stone-600',
  trailingText: 'truncate text-xs text-stone-600',
  sectionEyebrow:
    'text-xs font-semibold uppercase tracking-[0.2em] text-stone-400',
  sectionTitle:
    'mt-2 text-2xl font-semibold tracking-[-0.04em] text-ink md:text-3xl',
  sectionDescription: 'mt-3 text-sm leading-7 text-stone-600',
};

export const layoutStyles = {
  listHeaderDesktop: 'hidden items-end justify-between gap-3 sm:flex',
  listHeaderMobile: 'mb-3 flex items-center justify-between sm:hidden',
  listItems: 'grid gap-2.5 sm:mt-3',
};

export const selectableItemStyles = {
  active:
    'border-accent-300/65 bg-accent-50 shadow-[0_4px_12px_rgba(77,156,255,0.14)]',
  inactive: 'border-ink/8 bg-paper hover:border-ink/14 hover:bg-ink/8',
  mobile:
    'grid w-full min-w-0 grid-cols-[4.75rem_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border px-3 py-3 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 sm:hidden',
  desktop:
    'hidden w-full min-w-0 max-w-full grid-cols-[minmax(0,4.5rem)_minmax(0,1fr)_auto] items-center gap-3 rounded-lg border px-3 py-2.5 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 sm:grid',
  trailing: 'flex min-w-0 items-center justify-end gap-2',
};

export const buttonStyles = {
  modalSecondary:
    'w-full rounded-md border border-ink/10 bg-paper px-6 py-3 text-sm font-medium text-ink transition hover:bg-ink/10 md:w-auto',
  modalPrimary:
    'w-full rounded-md bg-accent-400 px-8 py-3 text-sm font-bold text-paper shadow-[0_10px_20px_rgba(77,156,255,0.2)] transition hover:-translate-y-0.5 hover:bg-accent-300 disabled:opacity-50 disabled:hover:translate-y-0 md:w-auto',
};
