import type { Database } from '../../lib/database.types';

export type Vehicle = Database['public']['Tables']['vehicles']['Row'];
export type NewVehicle = Database['public']['Tables']['vehicles']['Insert'];
export type UpdateVehicle = Database['public']['Tables']['vehicles']['Update'];
export type Client = Database['public']['Tables']['clients']['Row'];
export type Booking = Database['public']['Tables']['bookings']['Row'];
export type Service = Database['public']['Tables']['services']['Row'];

export type VehicleBooking = Booking & {
  clients: Client;
  services: Pick<Service, 'id' | 'name'>;
};

export type VehicleWithRelations = Vehicle & {
  clients: Client;
  bookings: VehicleBooking[];
};

export type VehicleListItem = Vehicle & {
  clients: Pick<Client, 'id' | 'full_name'>;
  bookings: Pick<Booking, 'id' | 'scheduled_at'>[];
};

export type VehicleOption = Pick<
  Vehicle,
  'id' | 'make' | 'model' | 'registration'
>;

export type VehiclesPage = {
  items: VehicleListItem[];
  totalCount: number;
  nextOffset: number | null;
};

export type VehicleMetrics = {
  totalVehicles: number;
  newVehiclesLast30Days: number;
  vehiclesWithHistory: number;
  uniqueMakes: number;
};
