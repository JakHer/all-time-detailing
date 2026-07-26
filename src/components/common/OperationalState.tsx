import { AlertTriangle, Inbox, RefreshCw } from 'lucide-react';
import { ActionButton } from '../primitives';

type OperationalStateProps = {
  variant: 'empty' | 'error';
  title: string;
  description: string;
  onRetry?: () => void;
  retryLabel?: string;
  compact?: boolean;
};

export const OperationalState = ({
  variant,
  title,
  description,
  onRetry,
  retryLabel = 'Sprobuj ponownie',
  compact = false,
}: OperationalStateProps) => {
  const Icon = variant === 'error' ? AlertTriangle : Inbox;

  return (
    <div
      className={`flex flex-col items-center justify-center px-5 py-8 text-center ${
        compact ? 'min-h-48' : 'min-h-72'
      }`}
    >
      <div
        className={`flex h-11 w-11 items-center justify-center rounded-md border ${
          variant === 'error'
            ? 'border-rose-200 bg-rose-50 text-rose-800'
            : 'border-ink/10 bg-paper text-stone-600'
        }`}
      >
        <Icon className="h-5 w-5" />
      </div>
      <h3 className="mt-4 text-base font-semibold text-ink">{title}</h3>
      <p className="mt-1.5 max-w-md text-sm leading-6 text-stone-600">
        {description}
      </p>
      {onRetry ? (
        <ActionButton
          icon={RefreshCw}
          onClick={onRetry}
          className="mt-5 h-10 rounded-lg px-4"
        >
          {retryLabel}
        </ActionButton>
      ) : null}
    </div>
  );
};
