import type { Booking } from '../../features/bookings/types';
import {
  formatWeekdayLabel,
  getTodayDateString,
  getWeekDateStrings,
} from '../../lib/dateUtils';
import { CollapsibleDetailSection } from '../details';
import { SelectableListItem } from '../entity/SelectableListItem';
import { EntityListHeader } from '../entity/EntityListHeader';
import { StatusBadge } from '../primitives/StatusBadge';
import { surfaceStyles } from '../design/styles';

type BookingWeekViewProps = {
  bookings: Booking[];
  selectedBookingId: string | null;
  selectedDate: string;
  onSelect: (bookingId: string) => void;
  onDaySelect: (dateString: string) => void;
};

export const BookingWeekView = ({
  bookings,
  selectedBookingId,
  selectedDate,
  onSelect,
  onDaySelect,
}: BookingWeekViewProps) => {
  const today = getTodayDateString();
  const weekDates = getWeekDateStrings(selectedDate);
  const bookingsByDate = weekDates.map((dateString) => ({
    dateString,
    bookings: bookings.filter((booking) => booking.date === dateString),
  }));

  return (
    <article className={surfaceStyles.entityList}>
      <EntityListHeader
        eyebrow="Tydzien"
        title="Plan tygodnia"
        count={`${bookings.length} wizyt w tygodniu`}
      />

      <div className="sm:mt-5">
        <div className="grid gap-2 sm:hidden">
          {bookingsByDate.map(({ dateString, bookings: dayBookings }) => {
            const hasBookings = dayBookings.length > 0;
            const isActiveDay = dateString === selectedDate;
            const dayLabel = formatWeekdayLabel(dateString, {
              weekday: 'short',
            });

            return (
              <button
                key={dateString}
                type="button"
                onClick={() => onDaySelect(dateString)}
                className={`grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 rounded-lg border px-3 py-3 text-left transition ${
                  isActiveDay
                    ? 'border-accent-200/20 bg-accent-300/8'
                    : hasBookings
                      ? 'border-emerald-200/12 bg-paper shadow-[inset_0_0_0_1px_rgba(52,211,153,0.06)] hover:border-emerald-200/20 hover:bg-ink/8'
                      : 'border-ink/8 bg-[linear-gradient(135deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] hover:border-ink/14 hover:bg-ink/8'
                }`}
              >
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                    {dayLabel}
                  </p>
                  <div className="mt-1 flex items-baseline gap-2">
                    <p className="text-lg font-semibold tracking-[-0.04em] text-ink">
                      {dateString.slice(-2)}
                    </p>
                    <p className="truncate text-sm text-stone-600">
                      {dayBookings.length === 0
                        ? 'Brak wizyt'
                        : dayBookings.length === 1
                          ? '1 wizyta'
                          : dayBookings.length < 5
                            ? `${dayBookings.length} wizyty`
                            : `${dayBookings.length} wizyt`}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  {isActiveDay ? (
                    <span className="text-[10px] font-semibold uppercase tracking-[0.14em] text-accent-700">
                      Dzien
                    </span>
                  ) : null}
                  <span
                    className={`inline-flex h-6 min-w-6 items-center justify-center rounded-full px-2 text-[10px] font-semibold ${getCountBadgeClassName(
                      dayBookings.length,
                    )}`}
                  >
                    {dayBookings.length}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="hidden sm:block">
          {bookingsByDate.map(({ dateString, bookings: dayBookings }) => {
            const hasBookings = dayBookings.length > 0;
            const isToday = dateString === today;
            const isActiveDay = dateString === selectedDate;
            const dayTitle = `${formatWeekdayLabel(dateString, {
              weekday: 'long',
            })} ${dateString.slice(-2)}`;
            const daySubtitle = formatWeekdayLabel(dateString, {
              month: 'long',
            });

            return (
              <div
                key={dateString}
                className={
                  isActiveDay
                    ? '[&>details]:border-accent-200/20 [&>details]:bg-accent-300/8'
                    : hasBookings
                      ? '[&>details]:border-emerald-200/10 [&>details]:shadow-[inset_0_0_0_1px_rgba(52,211,153,0.05)]'
                      : ''
                }
              >
                <CollapsibleDetailSection
                  title={dayTitle}
                  countLabel={daySubtitle}
                  defaultOpen={dateString === selectedDate}
                  summaryBadge={
                    hasBookings && !isToday ? (
                      <span
                        className={`inline-flex h-5 min-w-5 items-center justify-center rounded-full border border-[#272c33] px-1.5 text-[10px] font-semibold ${getCountBadgeClassName(
                          dayBookings.length,
                        )}`}
                        aria-label={`${dayBookings.length} ${dayBookings.length === 1 ? 'wizyta' : dayBookings.length < 5 ? 'wizyty' : 'wizyt'}`}
                      >
                        {dayBookings.length}
                      </span>
                    ) : null
                  }
                >
                  <div className="grid gap-2.5">
                    <div className="flex justify-end">
                      <button
                        type="button"
                        onClick={() => onDaySelect(dateString)}
                        className="rounded-full border border-ink/10 bg-paper px-3 py-1.5 text-[11px] font-medium text-stone-700 transition hover:border-ink/16 hover:bg-ink/10 hover:text-ink"
                      >
                        Otworz dzien
                      </button>
                    </div>

                    {dayBookings.length > 0 ? (
                      <div className="grid gap-2">
                        {dayBookings.map((booking) => {
                          const isActiveBooking =
                            booking.id === selectedBookingId;

                          return (
                            <div key={booking.id}>
                              <SelectableListItem
                                onClick={() => onSelect(booking.id)}
                                isActive={isActiveBooking}
                                mobileLeading={
                                  <div className="truncate text-sm font-semibold tracking-[-0.03em] text-ink">
                                    {booking.time}
                                  </div>
                                }
                                mobileBody={
                                  <p className="truncate text-sm font-medium text-ink">
                                    {booking.vehicle}{' '}
                                    <span className="text-stone-500">|</span>{' '}
                                    <span className="text-stone-600">
                                      {booking.client}
                                    </span>
                                  </p>
                                }
                                mobileTrailing={
                                  <div
                                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${getStatusDotClassName(booking.status)}`}
                                    aria-hidden="true"
                                  />
                                }
                                desktopLeading={
                                  <>
                                    <div className="text-[10px] font-semibold uppercase tracking-[0.16em] text-stone-500">
                                      Start
                                    </div>
                                    <div className="mt-0.5 text-base font-semibold tracking-[-0.03em] text-ink">
                                      {booking.time}
                                    </div>
                                  </>
                                }
                                desktopBody={
                                  <>
                                    <p className="truncate text-sm font-semibold text-ink">
                                      {booking.vehicle}
                                    </p>
                                    <p className="mt-0.5 truncate text-xs text-stone-600">
                                      {booking.client}
                                      <span className="px-1 text-stone-500">
                                        |
                                      </span>
                                      {booking.service}
                                    </p>
                                  </>
                                }
                                desktopTrailing={
                                  <>
                                    <p className="truncate text-xs text-stone-600">
                                      {booking.amount}
                                    </p>
                                    <div className="mt-1 flex justify-end">
                                      <StatusBadge status={booking.status} />
                                    </div>
                                  </>
                                }
                              />
                            </div>
                          );
                        })}
                      </div>
                    ) : (
                      <div className="flex min-h-16 items-center justify-center rounded-lg border border-dashed border-ink/8 bg-paper px-4 text-center text-sm text-stone-500 sm:min-h-20">
                        Brak wizyt w tym dniu.
                      </div>
                    )}
                  </div>
                </CollapsibleDetailSection>
              </div>
            );
          })}
        </div>
      </div>
    </article>
  );
};

const getCountBadgeClassName = (count: number) => {
  if (count === 0) {
    return 'bg-paper text-stone-500';
  }

  if (count >= 4) {
    return 'bg-rose-50 text-rose-800';
  }

  return 'bg-emerald-50 text-emerald-800';
};

const getStatusDotClassName = (status: Booking['status']) => {
  switch (status) {
    case 'Nowa':
      return 'bg-sky-300';
    case 'Potwierdzona':
      return 'bg-accent-300';
    case 'W realizacji':
      return 'bg-violet-300';
    case 'Gotowa do odbioru':
      return 'bg-emerald-300';
    case 'Anulowana':
      return 'bg-rose-300';
    default:
      return 'bg-stone-400';
  }
};
