import { useQuery } from '@tanstack/react-query';
import { fetchBookingFormOptions, fetchBookings } from './api';

export const bookingsQueryKey = ['bookings'] as const;
export const bookingFormOptionsQueryKey = ['booking-form-options'] as const;

export const useBookings = (search: string) => {
  return useQuery({
    queryKey: [...bookingsQueryKey, search],
    queryFn: () => fetchBookings(search),
  });
};

export const useBookingFormOptions = () => {
  return useQuery({
    queryKey: bookingFormOptionsQueryKey,
    queryFn: fetchBookingFormOptions,
  });
};
