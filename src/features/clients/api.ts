import { supabase } from '../../lib/supabase';
import type {
  ClientListItem,
  ClientOption,
  ClientsPage,
  ClientWithRelations,
  CustomerMetrics,
} from './types';

export const clientsKeys = {
  all: ['clients'] as const,
  lists: () => [...clientsKeys.all, 'list'] as const,
  list: (filters: string) => [...clientsKeys.lists(), { filters }] as const,
  details: () => [...clientsKeys.all, 'detail'] as const,
  detail: (id: string) => [...clientsKeys.details(), id] as const,
  metrics: () => [...clientsKeys.all, 'metrics'] as const,
};

const CLIENTS_PAGE_SIZE = 10;

export const getClientsPage = async ({
  query = '',
  offset = 0,
}: {
  query?: string;
  offset?: number;
}): Promise<ClientsPage> => {
  let request = supabase
    .from('clients')
    .select(
      'id, full_name, phone, email, notes, created_at, updated_at, vehicles(id), bookings(id, scheduled_at)',
      {
        count: 'exact',
      },
    )
    .order('created_at', { ascending: false })
    .range(offset, offset + CLIENTS_PAGE_SIZE - 1);

  const normalizedQuery = query.trim();

  if (normalizedQuery) {
    const escapedQuery = normalizedQuery.replace(/[%_,]/g, (character) => {
      if (character === '%') return '\\%';
      if (character === '_') return '\\_';
      return character;
    });

    request = request.or(
      `full_name.ilike.%${escapedQuery}%,phone.ilike.%${escapedQuery}%,email.ilike.%${escapedQuery}%`,
    );
  }

  const { data, error, count } = await request;

  if (error) {
    throw error;
  }

  const items = ((data ?? []) as unknown as ClientListItem[]).map((client) => ({
    ...client,
    vehicles: client.vehicles ?? [],
    bookings: [...(client.bookings ?? [])].sort(
      (a, b) =>
        new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime(),
    ),
  }));

  const totalCount = count ?? 0;
  const nextOffset =
    offset + items.length < totalCount ? offset + items.length : null;

  return {
    items,
    totalCount,
    nextOffset,
  };
};

export const getClient = async (id: string): Promise<ClientWithRelations> => {
  const { data, error } = await supabase
    .from('clients')
    .select(
      '*, vehicles(*), bookings(*, services(id, name), vehicles(id, make, model, registration))',
    )
    .eq('id', id)
    .single();

  if (error) {
    throw error;
  }

  const client = data as ClientWithRelations;

  return {
    ...client,
    vehicles: client.vehicles ?? [],
    bookings: [...(client.bookings ?? [])].sort(
      (a, b) =>
        new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime(),
    ),
  };
};

export const getCustomerMetrics = async (): Promise<CustomerMetrics> => {
  const [clientsResult, bookingsResult] = await Promise.all([
    supabase.from('clients').select('id, created_at'),
    supabase.from('bookings').select('client_id, price'),
  ]);

  if (clientsResult.error) {
    throw clientsResult.error;
  }

  if (bookingsResult.error) {
    throw bookingsResult.error;
  }

  const clients = clientsResult.data ?? [];
  const bookings = bookingsResult.data ?? [];
  const now = Date.now();
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

  const newClientsLast30Days = clients.filter((client) => {
    const createdAt = new Date(client.created_at).getTime();
    return Number.isFinite(createdAt) && createdAt >= thirtyDaysAgo;
  }).length;

  const bookingsByClient = bookings.reduce<Record<string, number>>(
    (accumulator, booking) => {
      accumulator[booking.client_id] =
        (accumulator[booking.client_id] ?? 0) + 1;
      return accumulator;
    },
    {},
  );

  const returningClients = Object.values(bookingsByClient).filter(
    (count) => count > 1,
  ).length;
  const activeClients = Object.keys(bookingsByClient).length;
  const returningRate =
    activeClients > 0 ? (returningClients / activeClients) * 100 : 0;

  const totalBookingValue = bookings.reduce(
    (sum, booking) => sum + Number(booking.price ?? 0),
    0,
  );
  const averageBookingValue =
    bookings.length > 0 ? totalBookingValue / bookings.length : 0;

  return {
    totalClients: clients.length,
    newClientsLast30Days,
    returningRate,
    averageBookingValue,
  };
};

export const getClientOptions = async (): Promise<ClientOption[]> => {
  const { data, error } = await supabase
    .from('clients')
    .select('id, full_name, phone, email')
    .order('full_name', { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []) as ClientOption[];
};
