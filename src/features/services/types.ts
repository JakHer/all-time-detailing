import type { Database } from '../../lib/database.types';

export type Service = Database['public']['Tables']['services']['Row'];
export type NewService = Database['public']['Tables']['services']['Insert'];
export type UpdateService = Database['public']['Tables']['services']['Update'];

export type ServicesPage = {
  items: Service[];
  totalCount: number;
  nextOffset: number | null;
};

export type ServiceMetrics = {
  totalServices: number;
  activeServices: number;
  averagePrice: number;
  mostPopularService?: string;
};
