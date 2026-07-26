import type { Booking } from '../data/bookings';
import type { BookingFormOptions } from '../lib/bookings';
import {
  formatMonthLabel,
  formatWeekdayLabel,
  getWeekDateStrings,
  isSameMonth,
} from '../lib/dateUtils';
import type { BookingCalendarView } from '../components/bookings/BookingToolbar';

export const bookingsQueryKey = ['bookings'] as const;
export const bookingFormOptionsQueryKey = ['booking-form-options'] as const;
export const emptyBookings: Booking[] = [];
export const emptyBookingFormOptions: BookingFormOptions = {
  clients: [],
  vehicles: [],
  services: [],
};

export const reportBookingError = (error: unknown) => {
  if (import.meta.env.DEV) {
    window.dispatchEvent(new CustomEvent('booking-error', { detail: error }));
  }
};

export const getVisibleBookings = (
  bookings: Booking[],
  calendarView: BookingCalendarView,
  selectedDate: string,
) => {
  if (calendarView === 'week') {
    const weekDates = new Set(getWeekDateStrings(selectedDate));
    return bookings.filter((booking) => weekDates.has(booking.date));
  }

  if (calendarView === 'month') {
    return bookings.filter((booking) =>
      isSameMonth(booking.date, selectedDate),
    );
  }

  return bookings.filter((booking) => booking.date === selectedDate);
};

export const getSelectedRangeLabel = (
  calendarView: BookingCalendarView,
  selectedDate: string,
  today: string,
) => {
  if (calendarView === 'week') {
    const weekDates = getWeekDateStrings(selectedDate);
    return `${formatWeekdayLabel(weekDates[0], {
      day: '2-digit',
      month: 'short',
    })} - ${formatWeekdayLabel(weekDates[6], {
      day: '2-digit',
      month: 'short',
    })}`;
  }

  if (calendarView === 'month') {
    return formatMonthLabel(selectedDate);
  }

  return formatSelectedDate(selectedDate, today);
};

export const getRangeLabelEyebrow = (calendarView: BookingCalendarView) => {
  if (calendarView === 'week') {
    return 'Wybrany tydzien';
  }

  if (calendarView === 'month') {
    return 'Wybrany miesiac';
  }

  return 'Wybrany dzien';
};

export const getBookingMetrics = (
  visibleBookings: Booking[],
  calendarView: BookingCalendarView,
) => {
  return [
    {
      label:
        calendarView === 'month'
          ? 'Wybrany miesiac'
          : calendarView === 'week'
            ? 'Wybrany tydzien'
            : 'Wybrany dzien',
      value: `${visibleBookings.length} wizyt`,
    },
    {
      label: 'Potwierdzone',
      value: `${visibleBookings.filter((booking) => booking.status === 'Potwierdzona').length}`,
    },
    {
      label: 'W realizacji',
      value: `${visibleBookings.filter((booking) => booking.status === 'W realizacji').length}`,
    },
    {
      label: 'Do kontaktu',
      value: `${visibleBookings.filter((booking) => booking.status === 'Nowa').length}`,
    },
  ];
};

export const getMobileBookingTitle = (calendarView: BookingCalendarView) => {
  switch (calendarView) {
    case 'week':
      return 'Plan tygodnia';
    case 'month':
      return 'Przeglad miesiaca';
    default:
      return 'Plan dnia';
  }
};

const formatSelectedDate = (value: string, today: string) => {
  const [year, month, day] = value.split('-').map(Number);

  if (!year || !month || !day) {
    return 'Nieprawidlowa data';
  }

  const formatted = new Intl.DateTimeFormat('pl-PL', {
    weekday: 'short',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(new Date(year, month - 1, day));

  if (value === today) {
    return `Dzis | ${formatted}`;
  }

  return formatted;
};
