import { z } from 'zod';
import { bookingStatuses, type Booking } from '../../features/bookings/types';
import type { ServiceOption } from '../../features/bookings/types';

export const bookingSchema = z.object({
  client: z.string().trim().min(1, 'Wybierz klienta lub wpisz jego nazwe.'),
  phone: z.string().trim().min(1, 'Podaj numer telefonu klienta.'),
  vehicle: z.string().trim().min(1, 'Wybierz pojazd lub wpisz model pojazdu.'),
  licensePlate: z.string().trim().min(1, 'Podaj numer rejestracyjny.'),
  scheduledAt: z.string().trim().min(1, 'Wybierz termin wizyty.'),
  serviceId: z.string().trim().min(1, 'Wybierz usluge z katalogu.'),
  duration: z.string().trim().min(1, 'Podaj planowany czas trwania.'),
  amount: z
    .string()
    .trim()
    .min(1, 'Podaj wartosc wizyty.')
    .refine(
      (value) =>
        Number.parseFloat(value.replace(',', '.').replace(/[^\d.]/g, '')) > 0,
      'Podaj wartosc wizyty wieksza od 0.',
    ),
  bay: z.string().trim().min(1, 'Podaj stanowisko.'),
  status: z.enum(bookingStatuses),
  notes: z.string(),
});

export type BookingFormValues = z.infer<typeof bookingSchema>;

export const createEmptyFormValues = (): BookingFormValues => {
  const now = new Date();
  now.setMinutes(Math.ceil(now.getMinutes() / 15) * 15, 0, 0);

  return {
    client: '',
    phone: '',
    vehicle: '',
    licensePlate: '',
    scheduledAt: `${createDateString(now)}T${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`,
    serviceId: '',
    duration: '2 h',
    amount: '0 zl',
    bay: 'Stanowisko 1',
    status: 'Nowa',
    notes: '',
  };
};

export const mapBookingToValues = (
  booking: Booking,
  services: ServiceOption[],
): BookingFormValues => {
  return {
    client: booking.client,
    phone: booking.phone,
    vehicle: booking.vehicle,
    licensePlate: booking.licensePlate,
    scheduledAt: `${booking.date}T${booking.time}`,
    serviceId:
      services.find((service) => service.name === booking.service)?.id ?? '',
    duration: booking.duration,
    amount: booking.amount,
    bay: booking.bay,
    status: booking.status,
    notes: booking.notes,
  };
};

export const parseDurationMinutes = (duration: string) => {
  const value = Number.parseFloat(duration.replace(/[^\d.]/g, ''));
  return Number.isNaN(value) ? 60 : Math.round(value * 60);
};

export const parseAmountValue = (amount: string) => {
  const value = Number.parseFloat(amount.replace(/[^\d.]/g, ''));
  return Number.isNaN(value) ? 0 : value;
};

const createDateString = (date: Date) => {
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-');
};
