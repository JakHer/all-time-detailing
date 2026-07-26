export type Booking = {
  id: string;
  clientId?: string;
  vehicleId?: string;
  date: string;
  time: string;
  client: string;
  phone: string;
  clientNotes?: string;
  clientVisits?: number;
  vehicle: string;
  vehicleDetails?: string;
  licensePlate: string;
  service: string;
  duration: string;
  amount: string;
  status: BookingStatus;
  bay: string;
  notes: string;
};

export const bookingStatuses = [
  'Nowa',
  'Potwierdzona',
  'W realizacji',
  'Gotowa do odbioru',
  'Anulowana',
] as const;

export type BookingStatus = (typeof bookingStatuses)[number];

import type { Database } from '../../lib/database.types';

export type ClientOption = {
  id: string;
  fullName: string;
  phone: string;
};

export type VehicleOption = {
  id: string;
  clientId: string;
  label: string;
  registration: string;
};

export type ServiceOption = {
  id: string;
  name: string;
  durationMinutes: number;
  basePrice: number;
};

export type BookingFormOptions = {
  clients: ClientOption[];
  vehicles: VehicleOption[];
  services: ServiceOption[];
};

export type BookingInsert = Omit<Booking, 'id'>;

export type BookingRow = Database['public']['Tables']['bookings']['Row'] & {
  clients: Database['public']['Tables']['clients']['Row'];
  vehicles: Database['public']['Tables']['vehicles']['Row'];
  services: Database['public']['Tables']['services']['Row'];
};
