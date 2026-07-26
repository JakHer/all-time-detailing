import type { Booking, BookingStatus } from './types';
import { supabase } from '../../lib/supabase';
import type {
  BookingInsert,
  BookingRow,
  ClientOption,
  ServiceOption,
  VehicleOption,
} from './types';

const bookingSelect = `
  id,
  scheduled_at,
  duration_minutes,
  price,
  status,
  bay,
  notes,
  clients!inner(id, full_name, phone, email, notes, created_at, updated_at),
  vehicles!inner(id, client_id, make, model, registration, production_year, color, notes, created_at, updated_at),
  services!inner(id, name, description, duration_minutes, base_price, is_active, created_at, updated_at)
`;

const matchesBookingSearch = (booking: Booking, search: string) =>
  [
    booking.client,
    booking.phone,
    booking.clientNotes,
    booking.vehicle,
    booking.vehicleDetails,
    booking.licensePlate,
    booking.service,
    booking.notes,
    booking.bay,
    booking.amount,
    booking.date,
    booking.time,
    booking.status,
  ]
    .filter((value): value is string => typeof value === 'string')
    .some((value) => value.toLowerCase().includes(search));

export const fetchBookings = async (search?: string) => {
  const query = supabase.from('bookings').select(
    `
      id,
      scheduled_at,
      duration_minutes,
      price,
      status,
      bay,
      notes,
      clients!inner(id, full_name, phone, email, notes, created_at, updated_at),
      vehicles!inner(id, client_id, make, model, registration, production_year, color, notes, created_at, updated_at),
      services!inner(id, name, description, duration_minutes, base_price, is_active, created_at, updated_at)
    `,
  );

  const { data, error } = await query.order('scheduled_at', {
    ascending: true,
  });

  if (error) {
    throw error;
  }

  const bookings = (data as BookingRow[]).map(mapBookingRowToViewModel);

  if (!search) {
    return bookings;
  }

  const normalizedSearch = search.trim().toLowerCase();

  if (!normalizedSearch) {
    return bookings;
  }

  return bookings.filter((booking) =>
    matchesBookingSearch(booking, normalizedSearch),
  );
};

export const fetchBookingFormOptions = async () => {
  const [clientsResult, vehiclesResult, servicesResult] = await Promise.all([
    supabase
      .from('clients')
      .select('id, full_name, phone')
      .order('full_name', { ascending: true }),
    supabase
      .from('vehicles')
      .select('id, client_id, make, model, registration')
      .order('registration', { ascending: true }),
    supabase
      .from('services')
      .select('id, name, duration_minutes, base_price')
      .eq('is_active', true)
      .order('name', { ascending: true }),
  ]);

  if (clientsResult.error) throw clientsResult.error;
  if (vehiclesResult.error) throw vehiclesResult.error;
  if (servicesResult.error) throw servicesResult.error;

  return {
    clients: (clientsResult.data ?? []).map(
      (client) =>
        ({
          id: client.id,
          fullName: client.full_name,
          phone: client.phone,
        }) satisfies ClientOption,
    ),
    vehicles: (vehiclesResult.data ?? []).map(
      (vehicle) =>
        ({
          id: vehicle.id,
          clientId: vehicle.client_id,
          label: `${vehicle.make} ${vehicle.model}`.trim(),
          registration: vehicle.registration,
        }) satisfies VehicleOption,
    ),
    services: (servicesResult.data ?? []).map(
      (service) =>
        ({
          id: service.id,
          name: service.name,
          durationMinutes: service.duration_minutes,
          basePrice: Number(service.base_price),
        }) satisfies ServiceOption,
    ),
  };
};

const fetchBookingById = async (bookingId: string) => {
  const { data, error } = await supabase
    .from('bookings')
    .select(bookingSelect)
    .eq('id', bookingId)
    .single();

  if (error) throw error;
  return mapBookingRowToViewModel(data as BookingRow);
};

const saveBookingAtomically = async (
  input: BookingInsert | Booking,
  options: { bookingId?: string; insertWithId?: boolean } = {},
) => {
  const { data: bookingId, error } = await supabase.rpc('save_booking', {
    p_booking_id: options.bookingId ?? null,
    p_insert_with_id: options.insertWithId ?? false,
    p_client_name: input.client,
    p_client_phone: input.phone,
    p_vehicle_label: input.vehicle,
    p_vehicle_registration: input.licensePlate,
    p_service_name: input.service,
    p_scheduled_at: combineDateAndTime(input.date, input.time),
    p_duration_minutes: parseDurationToMinutes(input.duration),
    p_price: parsePriceToNumber(input.amount),
    p_status: input.status,
    p_bay: input.bay,
    p_notes: input.notes,
  });

  if (error) throw error;
  return fetchBookingById(bookingId);
};

export const createBooking = async (input: BookingInsert) => {
  return saveBookingAtomically(input);
};

export const updateBooking = async (input: Booking) => {
  return saveBookingAtomically(input, { bookingId: input.id });
};

export const updateBookingStatus = async (
  bookingId: string,
  status: BookingStatus,
) => {
  const { data, error } = await supabase
    .from('bookings')
    .update({ status })
    .eq('id', bookingId)
    .select(
      `
      id,
      scheduled_at,
      duration_minutes,
      price,
      status,
      bay,
      notes,
      clients!inner(id, full_name, phone, email, notes, created_at, updated_at),
      vehicles!inner(id, client_id, make, model, registration, production_year, color, notes, created_at, updated_at),
      services!inner(id, name, description, duration_minutes, base_price, is_active, created_at, updated_at)
    `,
    )
    .single();

  if (error) throw error;
  return mapBookingRowToViewModel(data as BookingRow);
};

export const deleteBooking = async (bookingId: string) => {
  const { error } = await supabase
    .from('bookings')
    .delete()
    .eq('id', bookingId);

  if (error) throw error;
};

export const restoreBooking = async (input: Booking) => {
  return saveBookingAtomically(input, {
    bookingId: input.id,
    insertWithId: true,
  });
};

export const mapBookingRowToViewModel = (row: BookingRow): Booking => {
  const scheduledAt = new Date(row.scheduled_at);
  const vehicleDetails = [row.vehicles.color, row.vehicles.production_year]
    .filter(Boolean)
    .join(', ');

  return {
    id: row.id,
    clientId: row.clients.id,
    vehicleId: row.vehicles.id,
    date: formatLocalDate(scheduledAt),
    time: formatLocalTime(scheduledAt),
    client: row.clients.full_name,
    phone: row.clients.phone,
    clientNotes: row.clients.notes ?? '',
    vehicle: `${row.vehicles.make} ${row.vehicles.model}`.trim(),
    vehicleDetails,
    licensePlate: row.vehicles.registration,
    service: row.services.name,
    duration: formatDuration(row.duration_minutes),
    amount: formatPrice(row.price),
    status: row.status,
    bay: row.bay ?? '',
    notes: row.notes ?? '',
  };
};

export const combineDateAndTime = (date: string, time: string) => {
  return new Date(`${date}T${time}:00`).toISOString();
};

export const parseDurationToMinutes = (duration: string) => {
  const normalized = duration.replace(',', '.').trim();
  const numericValue = Number.parseFloat(normalized.replace(/[^\d.]/g, ''));

  if (Number.isNaN(numericValue) || numericValue <= 0) {
    return 60;
  }

  return Math.round(numericValue * 60);
};

export const parsePriceToNumber = (amount: string) => {
  const normalized = amount.replace(',', '.').replace(/[^\d.]/g, '');
  const numericValue = Number.parseFloat(normalized);

  if (Number.isNaN(numericValue) || numericValue < 0) {
    return 0;
  }

  return numericValue;
};

export const formatDuration = (durationMinutes: number) => {
  const hours = durationMinutes / 60;
  return Number.isInteger(hours) ? `${hours} h` : `${hours.toFixed(1)} h`;
};

export const formatPrice = (price: number) => {
  return `${new Intl.NumberFormat('pl-PL', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(price)} zł`;
};

const formatLocalDate = (value: Date) => {
  const year = value.getFullYear();
  const month = String(value.getMonth() + 1).padStart(2, '0');
  const day = String(value.getDate()).padStart(2, '0');

  return `${year}-${month}-${day}`;
};

const formatLocalTime = (value: Date) => {
  const hours = String(value.getHours()).padStart(2, '0');
  const minutes = String(value.getMinutes()).padStart(2, '0');

  return `${hours}:${minutes}`;
};
