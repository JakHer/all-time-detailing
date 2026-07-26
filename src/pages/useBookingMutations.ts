import { useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';
import type { Booking, BookingStatus } from '../features/bookings/types';
import {
  createBooking,
  deleteBooking,
  restoreBooking,
  updateBooking,
  updateBookingStatus,
} from '../features/bookings/api';
import {
  bookingFormOptionsQueryKey,
  bookingsQueryKey,
} from '../features/bookings/hooks';
import { reportBookingError } from './bookingsPageUtils';

type NewBookingPayload = Omit<Booking, 'id'>;
type SaveBookingResult = {
  booking: Booking;
  mode: 'create' | 'edit';
};
type BookingMutationVariables = {
  bookingId: string;
};
type RestoreStatusVariables = {
  bookingId: string;
  status: BookingStatus;
};
type MutationContext = {
  previousBookings?: Booking[];
};

type UseBookingMutationsParams = {
  normalizedQuery: string;
  onBookingSaved: (result: SaveBookingResult) => void;
  onBookingRestored: (booking: Booking) => void;
};

export const useBookingMutations = ({
  normalizedQuery,
  onBookingSaved,
  onBookingRestored,
}: UseBookingMutationsParams) => {
  const queryClient = useQueryClient();

  const saveBookingMutation = useMutation<
    SaveBookingResult,
    Error,
    Booking | NewBookingPayload
  >({
    mutationFn: async (payload) => {
      if ('id' in payload) {
        return {
          booking: await updateBooking(payload),
          mode: 'edit' as const,
        };
      }

      return {
        booking: await createBooking(payload),
        mode: 'create' as const,
      };
    },
    onSuccess: async (result) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: bookingsQueryKey }),
        queryClient.invalidateQueries({ queryKey: bookingFormOptionsQueryKey }),
      ]);

      onBookingSaved(result);
    },
    onError: (error) => {
      reportBookingError(error);
      toast.error('Nie udalo sie zapisac rezerwacji', {
        description: 'Sprawdz polaczenie z Supabase i strukture tabel.',
      });
    },
  });

  const cancelBookingMutation = useMutation<
    Booking,
    Error,
    BookingMutationVariables,
    MutationContext
  >({
    mutationFn: ({ bookingId }) => updateBookingStatus(bookingId, 'Anulowana'),
    onMutate: async ({ bookingId }) => {
      await queryClient.cancelQueries({
        queryKey: [...bookingsQueryKey, normalizedQuery],
      });
      const previousBookings = queryClient.getQueryData<Booking[]>([
        ...bookingsQueryKey,
        normalizedQuery,
      ]);

      queryClient.setQueryData<Booking[]>(
        [...bookingsQueryKey, normalizedQuery],
        (old) =>
          old?.map((item) =>
            item.id === bookingId
              ? { ...item, status: 'Anulowana' as const }
              : item,
          ),
      );

      return { previousBookings };
    },
    onError: (error, _variables, context) => {
      if (context?.previousBookings) {
        queryClient.setQueryData(
          [...bookingsQueryKey, normalizedQuery],
          context.previousBookings,
        );
      }
      reportBookingError(error);
      toast.error('Nie udalo sie anulowac wizyty');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: bookingsQueryKey });
    },
  });

  const restoreStatusMutation = useMutation<
    Booking,
    Error,
    RestoreStatusVariables,
    MutationContext
  >({
    mutationFn: ({ bookingId, status }) =>
      updateBookingStatus(bookingId, status),
    onMutate: async ({ bookingId, status }) => {
      await queryClient.cancelQueries({
        queryKey: [...bookingsQueryKey, normalizedQuery],
      });
      const previousBookings = queryClient.getQueryData<Booking[]>([
        ...bookingsQueryKey,
        normalizedQuery,
      ]);

      queryClient.setQueryData<Booking[]>(
        [...bookingsQueryKey, normalizedQuery],
        (old) =>
          old?.map((item) =>
            item.id === bookingId ? { ...item, status } : item,
          ),
      );

      return { previousBookings };
    },
    onError: (error, _variables, context) => {
      if (context?.previousBookings) {
        queryClient.setQueryData(
          [...bookingsQueryKey, normalizedQuery],
          context.previousBookings,
        );
      }
      reportBookingError(error);
      toast.error('Nie udalo sie cofnac anulowania');
    },
    onSettled: () => {
      queryClient.invalidateQueries({ queryKey: bookingsQueryKey });
    },
  });

  const deleteBookingMutation = useMutation<
    void,
    Error,
    BookingMutationVariables
  >({
    mutationFn: ({ bookingId }) => deleteBooking(bookingId),
    onError: (error) => {
      reportBookingError(error);
      toast.error('Nie udalo sie usunac wizyty');
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: bookingsQueryKey });
    },
  });

  const restoreBookingMutation = useMutation<Booking, Error, Booking>({
    mutationFn: (booking) => restoreBooking(booking),
    onSuccess: (booking) => {
      queryClient.invalidateQueries({ queryKey: bookingsQueryKey });
      onBookingRestored(booking);
    },
    onError: (error) => {
      reportBookingError(error);
      toast.error('Nie udalo sie przywrocic wizyty');
    },
  });

  return {
    saveBookingMutation,
    cancelBookingMutation,
    restoreStatusMutation,
    deleteBookingMutation,
    restoreBookingMutation,
  };
};
