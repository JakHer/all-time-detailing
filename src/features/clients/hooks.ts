import {
  useInfiniteQuery,
  useMutation,
  useQuery,
  useQueryClient,
} from '@tanstack/react-query';
import {
  clientsKeys,
  getClient,
  getClientOptions,
  getClientsPage,
  getCustomerMetrics,
} from './api';
import { supabase } from '../../lib/supabase';
import type { NewClient, UpdateClient } from './types';

export const useClients = (query: string) => {
  return useInfiniteQuery({
    queryKey: clientsKeys.list(query),
    queryFn: ({ pageParam }) =>
      getClientsPage({
        query,
        offset: pageParam as number,
      }),
    initialPageParam: 0,
    getNextPageParam: (lastPage) => lastPage.nextOffset,
  });
};

export const useClient = (id: string) => {
  return useQuery({
    queryKey: clientsKeys.detail(id),
    queryFn: () => getClient(id),
    enabled: !!id,
  });
};

export const useCustomerMetrics = () => {
  return useQuery({
    queryKey: clientsKeys.metrics(),
    queryFn: getCustomerMetrics,
  });
};

export const useClientOptions = () => {
  return useQuery({
    queryKey: [...clientsKeys.all, 'options'],
    queryFn: getClientOptions,
  });
};

export const useCreateClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (newClient: NewClient) => {
      const { data, error } = await supabase
        .from('clients')
        .insert(newClient)
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: clientsKeys.metrics() });
      queryClient.invalidateQueries({ queryKey: clientsKeys.all });
    },
  });
};

export const useUpdateClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({ id, ...updates }: UpdateClient & { id: string }) => {
      const { data, error } = await supabase
        .from('clients')
        .update(updates)
        .eq('id', id)
        .select()
        .single();

      if (error) {
        throw error;
      }

      return data;
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: clientsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: clientsKeys.detail(data.id) });
      queryClient.invalidateQueries({ queryKey: clientsKeys.metrics() });
      queryClient.invalidateQueries({ queryKey: clientsKeys.all });
    },
  });
};

export const useDeleteClient = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('clients').delete().eq('id', id);

      if (error) {
        throw error;
      }
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: clientsKeys.lists() });
      queryClient.invalidateQueries({ queryKey: clientsKeys.metrics() });
      queryClient.invalidateQueries({ queryKey: clientsKeys.all });
    },
  });
};
