import type { BookingStatus } from '../bookings/types';

export type DashboardMetric = {
  label: string;
  value: string;
  detail: string;
};

export type LiveJob = {
  id: string;
  date: string;
  time: string;
  vehicle: string;
  client: string;
  service: string;
  amount: string;
  status: BookingStatus;
};

export type FeaturedService = {
  id: string;
  name: string;
  description: string;
};

export type DashboardData = {
  metrics: DashboardMetric[];
  queue: LiveJob[];
  featuredServices: FeaturedService[];
};
