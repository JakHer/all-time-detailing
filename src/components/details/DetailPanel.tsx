import { X } from 'lucide-react';
import type { ReactNode } from 'react';
import { surfaceStyles } from '../design/styles';

type DetailPanelProps = {
  children: ReactNode;
  variant?: 'card' | 'sheet';
  className?: string;
};

type DetailCloseButtonProps = {
  label: string;
  onClick: () => void;
};

type DetailPlaceholderProps = {
  icon?: ReactNode;
  title?: string;
  message: string;
};

export const DetailPanel = ({
  children,
  variant = 'card',
  className = '',
}: DetailPanelProps) => {
  const panelClassName =
    variant === 'sheet'
      ? 'w-full max-w-full overflow-hidden'
      : surfaceStyles.detailPanel;

  return (
    <article className={`${panelClassName} ${className}`.trim()}>
      {children}
    </article>
  );
};

export const DetailCloseButton = ({
  label,
  onClick,
}: DetailCloseButtonProps) => {
  return (
    <button
      type="button"
      onClick={onClick}
      onPointerDown={(event) => {
        event.preventDefault();
        onClick();
      }}
      className="inline-flex h-10 w-10 cursor-pointer items-center justify-center rounded-md border border-ink/10 bg-paper text-ink transition hover:border-ink/16 hover:bg-ink/10"
      aria-label={label}
      title={label}
    >
      <X className="h-4.5 w-4.5" />
    </button>
  );
};

export const DetailPlaceholder = ({
  icon,
  title,
  message,
}: DetailPlaceholderProps) => {
  return (
    <DetailPanel>
      <div className="flex min-h-128 items-center justify-center rounded-lg border border-dashed border-ink/10 bg-paper px-4 py-8 text-center text-sm leading-7 text-stone-400">
        <div>
          {icon ? (
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-lg bg-paper">
              {icon}
            </div>
          ) : null}
          {title ? (
            <h3 className="mt-6 font-semibold text-ink/40">{title}</h3>
          ) : null}
          <p
            className={
              title || icon ? 'mt-2 max-w-sm text-sm leading-relaxed' : ''
            }
          >
            {message}
          </p>
        </div>
      </div>
    </DetailPanel>
  );
};
