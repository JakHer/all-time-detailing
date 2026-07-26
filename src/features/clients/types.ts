import type { Database } from '../../lib/database.types';

export type Client = Database['public']['Tables']['clients']['Row'];
export type NewClient = Database['public']['Tables']['clients']['Insert'];
export type UpdateClient = Database['public']['Tables']['clients']['Update'];
export type BookingRecord = Database['public']['Tables']['bookings']['Row'];
type ServiceRow = Database['public']['Tables']['services']['Row'];
type VehicleRow = Database['public']['Tables']['vehicles']['Row'];

export type ClientBooking = BookingRecord & {
  services: Pick<ServiceRow, 'id' | 'name'>;
  vehicles: Pick<VehicleRow, 'id' | 'make' | 'model' | 'registration'>;
};

export type ClientWithRelations = Client & {
  vehicles: VehicleRow[];
  bookings: ClientBooking[];
};

export type ClientListItem = Client & {
  vehicles: Pick<VehicleRow, 'id'>[];
  bookings: Pick<BookingRecord, 'id' | 'scheduled_at'>[];
};

export type ClientOption = Pick<Client, 'id' | 'full_name' | 'phone' | 'email'>;

export type ClientsPage = {
  items: ClientListItem[];
  totalCount: number;
  nextOffset: number | null;
};

export type CustomerMetrics = {
  totalClients: number;
  newClientsLast30Days: number;
  returningRate: number;
  averageBookingValue: number;
};
