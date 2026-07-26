import { supabase } from '../../lib/supabase';
import type { Service, ServiceMetrics, ServicesPage } from './types';

export const servicesKeys = {
  all: ['services'] as const,
  lists: () => [...servicesKeys.all, 'list'] as const,
  list: (filters: string) => [...servicesKeys.lists(), { filters }] as const,
  details: () => [...servicesKeys.all, 'detail'] as const,
  detail: (id: string) => [...servicesKeys.details(), id] as const,
  metrics: () => [...servicesKeys.all, 'metrics'] as const,
};

const SERVICES_PAGE_SIZE = 10;

export const getServicesPage = async ({
  query = '',
  offset = 0,
}: {
  query?: string;
  offset?: number;
}): Promise<ServicesPage> => {
  let request = supabase
    .from('services')
    .select('*', { count: 'exact' })
    .order('name', { ascending: true })
    .range(offset, offset + SERVICES_PAGE_SIZE - 1);

  const normalizedQuery = query.trim();

  if (normalizedQuery) {
    const escapedQuery = normalizedQuery.replace(/[%_,]/g, (character) => {
      if (character === '%') return '\\%';
      if (character === '_') return '\\_';
      return character;
    });

    request = request.or(
      `name.ilike.%${escapedQuery}%,description.ilike.%${escapedQuery}%`,
    );
  }

  const { data, error, count } = await request;

  if (error) {
    throw error;
  }

  const items = (data ?? []) as Service[];
  const totalCount = count ?? 0;
  const nextOffset =
    offset + items.length < totalCount ? offset + items.length : null;

  return {
    items,
    totalCount,
    nextOffset,
  };
};

export const getService = async (id: string): Promise<Service> => {
  const { data, error } = await supabase
    .from('services')
    .select('*')
    .eq('id', id)
    .single();

  if (error) {
    throw error;
  }

  return data;
};

export const getServiceMetrics = async (): Promise<ServiceMetrics> => {
  const { data, error } = await supabase
    .from('services')
    .select('id, base_price, is_active');

  if (error) throw error;

  const services = data ?? [];
  const activeServices = services.filter((service) => service.is_active).length;
  const totalPrice = services.reduce(
    (sum, service) => sum + Number(service.base_price),
    0,
  );
  const averagePrice = services.length > 0 ? totalPrice / services.length : 0;

  return {
    totalServices: services.length,
    activeServices,
    averagePrice,
  };
};
