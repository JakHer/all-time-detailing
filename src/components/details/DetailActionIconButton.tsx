import type { ReactNode } from 'react';

type DetailActionIconButtonProps = {
  children: ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  tone?: 'default' | 'warning' | 'danger';
};

export const DetailActionIconButton = ({
  children,
  label,
  onClick,
  disabled = false,
  tone = 'default',
}: DetailActionIconButtonProps) => {
  const toneClasses =
    tone === 'danger'
      ? 'border-rose-200 bg-rose-50 text-rose-800 hover:border-rose-300 hover:bg-rose-100'
      : tone === 'warning'
        ? 'border-amber-200 bg-amber-50 text-amber-800 hover:border-amber-300 hover:bg-amber-100'
        : 'border-ink/10 bg-paper text-ink hover:border-ink/16 hover:bg-ink/10';

  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={`flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border transition ${toneClasses} disabled:cursor-not-allowed disabled:opacity-50`}
    >
      {children}
    </button>
  );
};
