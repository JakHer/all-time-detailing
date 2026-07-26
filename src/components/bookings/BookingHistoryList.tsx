import type { BookingStatus } from '../../features/bookings/types';
import { StatusBadge } from '../primitives/StatusBadge';
import { NavigationRow } from '../details';

export type BookingHistoryListItem = {
  id: string;
  title: string;
  subtitle?: string;
  meta?: string;
  status: string;
  onClick?: () => void;
};

type BookingHistoryListProps = {
  items: BookingHistoryListItem[];
  emptyMessage: string;
};

export const BookingHistoryList = ({
  items,
  emptyMessage,
}: BookingHistoryListProps) => {
  if (items.length === 0) {
    return <EmptyPanelMessage message={emptyMessage} />;
  }

  return (
    <div className="grid gap-2.5">
      {items.map((item) => {
        const description = [item.subtitle, item.meta]
          .filter(Boolean)
          .join(' | ');

        return item.onClick ? (
          <NavigationRow
            key={item.id}
            onClick={item.onClick}
            ariaLabel={`Przejdz do szczegolow: ${item.title}`}
            title={item.title}
            description={description}
            trailing={
              <StatusBadge
                status={normalizeBookingStatus(item.status)}
                className="max-w-full px-2.5 text-[11px] sm:px-3 sm:text-xs"
              />
            }
          />
        ) : (
          <div
            key={item.id}
            className="flex min-w-0 max-w-full items-start justify-between gap-2.5 overflow-hidden rounded-lg border border-ink/8 bg-paper p-3.5 text-left transition hover:border-ink/14 hover:bg-ink/8 sm:items-center sm:gap-3"
          >
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-semibold text-ink">
                {item.title}
              </p>
              {description ? (
                <p className="mt-1 truncate text-xs text-stone-500">
                  {description}
                </p>
              ) : null}
            </div>
            <StatusBadge
              status={normalizeBookingStatus(item.status)}
              className="max-w-full px-2.5 text-[11px] sm:px-3 sm:text-xs"
            />
          </div>
        );
      })}
    </div>
  );
};

const EmptyPanelMessage = ({ message }: { message: string }) => {
  return (
    <p className="rounded-lg border border-dashed border-ink/8 bg-paper p-4 text-center text-sm text-stone-500">
      {message}
    </p>
  );
};

const normalizeBookingStatus = (status: string): BookingStatus => {
  switch (status) {
    case 'Nowa':
    case 'Potwierdzona':
    case 'W realizacji':
    case 'Gotowa do odbioru':
    case 'Anulowana':
      return status;
    default:
      return 'Nowa';
  }
};
