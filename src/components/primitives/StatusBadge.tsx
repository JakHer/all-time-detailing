import type { BookingStatus } from '../../features/bookings/types';

const statusStyles: Record<BookingStatus, string> = {
  Nowa: 'border-sky-200 bg-sky-100 text-sky-800',
  Potwierdzona: 'border-accent-200 bg-accent-100 text-accent-800',
  'W realizacji': 'border-violet-200 bg-violet-100 text-violet-800',
  'Gotowa do odbioru': 'border-emerald-200 bg-emerald-100 text-emerald-800',
  Anulowana: 'border-rose-200 bg-rose-100 text-rose-800',
};

type StatusBadgeProps = {
  status: BookingStatus;
  className?: string;
};

export const StatusBadge = ({ status, className = '' }: StatusBadgeProps) => {
  return (
    <span
      className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${statusStyles[status]} ${className}`}
    >
      {status}
    </span>
  );
};
