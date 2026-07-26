import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  getVehicle,
  getVehicleMetrics,
  getVehicleOptions,
  getVehiclesPage,
  vehiclesKeys,
} from './api';
import { supabase } from '../../lib/supabase';
import type { NewVehicle, UpdateVehicle, VehicleWithRelations } from './types';

export const useVehicles = (query: string) => {
  return useInfiniteQuery({
    queryKey: vehiclesKeys.list(query),
    queryFn: ({ pageParam }) =>
      getVehiclesPage({
        query,
        offset: pageParam as number,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextOffset,
  });
};

export const useVehicle = (id: string) => {
  return useQuery({
    queryKey: vehiclesKeys.detail(id),
    queryFn: () => getVehicle(id),
    enabled: !!id,
  });
};

export const useVehicleMetrics = () => {
  return useQuery({
    queryKey: vehiclesKeys.metrics(),
    queryFn: getVehicleMetrics,
  });
};

export const useVehicleOptions = () => {
  return useQuery({
    queryKey: [...vehiclesKeys.all, 'options'],
    queryFn: getVehicleOptions,
  });
};

export const useCreateVehicle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newVehicle: NewVehicle) => {
      const { data, error } = await supabase
        .from('vehicles')
        .insert(newVehicle)
        .select(
          'id, client_id, make, model, registration, production_year, color, featured_image_url, notes, created_at, updated_at, clients(*), bookings(*, clients(*), services(id, name))',
        )
        .single();

      if (error) {
        throw error;
      }

      return data as unknown as VehicleWithRelations;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vehiclesKeys.all });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });
};

export const useUpdateVehicle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: UpdateVehicle & { id: string }) => {
      const { data, error } = await supabase
        .from('vehicles')
        .update(updates)
        .eq('id', id)
        .select(
          'id, client_id, make, model, registration, production_year, color, featured_image_url, notes, created_at, updated_at, clients(*), bookings(*, clients(*), services(id, name))',
        )
        .single();

      if (error) {
        throw error;
      }

      return data as unknown as VehicleWithRelations;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: vehiclesKeys.all });
      queryClient.invalidateQueries({ queryKey: vehiclesKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });
};

export const useDeleteVehicle = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('vehicles').delete().eq('id', id);

      if (error) {
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: vehiclesKeys.all });
      queryClient.invalidateQueries({ queryKey: ['clients'] });
    },
  });
};
