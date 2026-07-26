import { useQuery } from '@tanstack/react-query';
import { fetchDashboardData } from './api';

export const dashboardQueryKey = ['dashboard'] as const;

export const useDashboardData = () => {
  return useQuery({
    queryKey: dashboardQueryKey,
    queryFn: fetchDashboardData,
  });
};
