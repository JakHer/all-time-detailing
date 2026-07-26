import { supabase } from '../../lib/supabase';
import type {
  VehicleListItem,
  VehicleMetrics,
  VehicleOption,
  VehiclesPage,
  VehicleWithRelations,
} from './types';

export const vehiclesKeys = {
  all: ['vehicles'] as const,
  lists: () => [...vehiclesKeys.all, 'list'] as const,
  list: (filters: string) => [...vehiclesKeys.lists(), { filters }] as const,
  detail: (id: string) => [...vehiclesKeys.all, 'detail', id] as const,
  metrics: () => [...vehiclesKeys.all, 'metrics'] as const,
};

const VEHICLES_PAGE_SIZE = 10;

export const getVehiclesPage = async ({
  query = '',
  offset = 0,
}: {
  query?: string;
  offset?: number;
}): Promise<VehiclesPage> => {
  let request = supabase
    .from('vehicles')
    .select(
      'id, client_id, make, model, registration, production_year, color, featured_image_url, notes, created_at, updated_at, clients(id, full_name), bookings(id, scheduled_at)',
      { count: 'exact' },
    )
    .order('created_at', { ascending: false })
    .range(offset, offset + VEHICLES_PAGE_SIZE - 1);

  const normalizedQuery = query.trim();

  if (normalizedQuery) {
    const escapedQuery = normalizedQuery.replace(/[%_,]/g, (character) => {
      if (character === '%') return '\\%';
      if (character === '_') return '\\_';
      return character;
    });

    request = request.or(
      `make.ilike.%${escapedQuery}%,model.ilike.%${escapedQuery}%,registration.ilike.%${escapedQuery}%,color.ilike.%${escapedQuery}%,clients.full_name.ilike.%${escapedQuery}%`,
    );
  }

  const { data, error, count } = await request;

  if (error) {
    throw error;
  }

  const items = ((data ?? []) as unknown as VehicleListItem[]).map(
    (vehicle) => ({
      ...vehicle,
      bookings: [...(vehicle.bookings ?? [])].sort(
        (a, b) =>
          new Date(b.scheduled_at).getTime() -
          new Date(a.scheduled_at).getTime(),
      ),
    }),
  );

  const totalCount = count ?? 0;
  const nextOffset =
    offset + items.length < totalCount ? offset + items.length : null;

  return {
    items,
    totalCount,
    nextOffset,
  };
};

export const getVehicle = async (id: string): Promise<VehicleWithRelations> => {
  const { data, error } = await supabase
    .from('vehicles')
    .select(
      'id, client_id, make, model, registration, production_year, color, featured_image_url, notes, created_at, updated_at, clients(*), bookings(*, clients(*), services(id, name))',
    )
    .eq('id', id)
    .single();

  if (error) {
    throw error;
  }

  const vehicle = data as unknown as VehicleWithRelations;

  return {
    ...vehicle,
    bookings: [...(vehicle.bookings ?? [])].sort(
      (a, b) =>
        new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime(),
    ),
  };
};

export const getVehicleMetrics = async (): Promise<VehicleMetrics> => {
  const { data, error } = await supabase
    .from('vehicles')
    .select('id, make, created_at, bookings(id)');

  if (error) {
    throw error;
  }

  const vehicles = (data ?? []) as Array<{
    id: string;
    make: string;
    created_at: string;
    bookings: Array<{ id: string }> | null;
  }>;

  const now = Date.now();
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
  const newVehiclesLast30Days = vehicles.filter((vehicle) => {
    const createdAt = new Date(vehicle.created_at).getTime();
    return Number.isFinite(createdAt) && createdAt >= thirtyDaysAgo;
  }).length;

  const vehiclesWithHistory = vehicles.filter(
    (vehicle) => (vehicle.bookings?.length ?? 0) > 0,
  ).length;
  const uniqueMakes = new Set(
    vehicles.map((vehicle) => vehicle.make.trim()).filter(Boolean),
  ).size;

  return {
    totalVehicles: vehicles.length,
    newVehiclesLast30Days,
    vehiclesWithHistory,
    uniqueMakes,
  };
};

export const getVehicleOptions = async (): Promise<VehicleOption[]> => {
  const { data, error } = await supabase
    .from('vehicles')
    .select('id, make, model, registration')
    .order('registration', { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []) as VehicleOption[];
};
