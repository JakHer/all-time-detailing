import type { Booking } from '../../data/bookings';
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
