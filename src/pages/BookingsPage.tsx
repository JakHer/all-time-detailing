import { useDeferredValue, useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { type BookingCalendarView } from '../components/bookings/BookingToolbar';
import { useResponsiveDetailsPanel } from '../components/layout/useResponsiveDetailsPanel';
import { type Booking } from '../features/bookings/types';
import { scrollPageToTop } from '../lib/scroll';
import { useBookingFormOptions, useBookings } from '../features/bookings/hooks';
import {
  getTodayDateString,
  shiftDateByDays,
  shiftDateByMonths,
} from '../lib/dateUtils';
import {
  emptyBookingFormOptions,
  emptyBookings,
  getBookingMetrics,
  getRangeLabelEyebrow,
  getSelectedRangeLabel,
  getVisibleBookings,
  reportBookingError,
} from './bookingsPageUtils';
import { BookingsPageView } from './BookingsPageView';
import { useBookingMutations } from './useBookingMutations';

type ModalMode = 'create' | 'edit' | null;
type NewBookingPayload = Omit<Booking, 'id'>;

export const BookingsPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const today = getTodayDateString();
  const {
    isDesktopDetailsLayout,
    isMobileDetailsOpen,
    setIsMobileDetailsOpen,
    openDetailsForCurrentLayout,
    closeMobileDetails,
  } = useResponsiveDetailsPanel();
  const [selectedDate, setSelectedDate] = useState(today);
  const [selectedBookingId, setSelectedBookingId] = useState<string | null>(
    null,
  );
  const [query, setQuery] = useState('');
  const [calendarView, setCalendarView] = useState<BookingCalendarView>('day');
  const [modalMode, setModalMode] = useState<ModalMode>(null);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);

  const deferredQuery = useDeferredValue(query);
  const normalizedQuery = deferredQuery.trim().toLowerCase();

  const bookingsQuery = useBookings(normalizedQuery);
  const bookingFormOptionsQuery = useBookingFormOptions();

  const bookings = bookingsQuery.data ?? emptyBookings;
  const bookingFormOptions =
    bookingFormOptionsQuery.data ?? emptyBookingFormOptions;
  const isLoading =
    bookingsQuery.isLoading || bookingFormOptionsQuery.isLoading;
  const hasLoadError = bookingsQuery.isError || bookingFormOptionsQuery.isError;
  const returnTo = searchParams.get('returnTo');

  useEffect(() => {
    if (searchParams.get('nowa') === '1' && bookingFormOptionsQuery.isSuccess) {
      setModalMode('create');
      const nextParams = new URLSearchParams(searchParams);
      nextParams.delete('nowa');
      setSearchParams(nextParams, { replace: true });
    }
  }, [bookingFormOptionsQuery.isSuccess, searchParams, setSearchParams]);

  useEffect(() => {
    const bookingIdFromQuery = searchParams.get('booking');
    const dateFromQuery = searchParams.get('date');

    if (!bookingIdFromQuery || bookingsQuery.isLoading) {
      return;
    }

    const bookingFromQuery = bookings.find(
      (booking) => booking.id === bookingIdFromQuery,
    );

    if (!bookingFromQuery) {
      if (bookingsQuery.isSuccess) {
        const nextParams = new URLSearchParams(searchParams);
        nextParams.delete('booking');
        nextParams.delete('date');
        setSearchParams(nextParams, { replace: true });
      }
      return;
    }

    setCalendarView('day');
    setSelectedDate(dateFromQuery || bookingFromQuery.date);
    setSelectedBookingId(bookingFromQuery.id);
    openDetailsForCurrentLayout();
    scrollPageToTop();

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('booking');
    nextParams.delete('date');
    setSearchParams(nextParams, { replace: true });
  }, [
    bookings,
    bookingsQuery.isLoading,
    bookingsQuery.isSuccess,
    openDetailsForCurrentLayout,
    searchParams,
    setSearchParams,
  ]);

  useEffect(() => {
    if (bookingsQuery.error) {
      reportBookingError(bookingsQuery.error);
      toast.error('Nie udalo sie pobrac danych rezerwacji', {
        description:
          'Sprawdz polaczenie z Supabase i czy schema SQL zostala uruchomiona poprawnie.',
      });
    }
  }, [bookingsQuery.error]);

  useEffect(() => {
    if (bookingFormOptionsQuery.error) {
      reportBookingError(bookingFormOptionsQuery.error);
      toast.error('Nie udalo sie pobrac danych formularza', {
        description:
          'Lista klientow, pojazdow lub uslug nie mogla zostac wczytana z Supabase.',
      });
    }
  }, [bookingFormOptionsQuery.error]);

  const visibleBookings = useMemo(
    () => getVisibleBookings(bookings, calendarView, selectedDate),
    [bookings, calendarView, selectedDate],
  );

  useEffect(() => {
    setSelectedBookingId((current) => {
      if (
        current &&
        visibleBookings.some((booking) => booking.id === current)
      ) {
        return current;
      }

      return null;
    });
  }, [visibleBookings]);

  useEffect(() => {
    if (calendarView !== 'day') {
      closeMobileDetails();
    }
  }, [calendarView, closeMobileDetails]);

  const selectedBooking =
    visibleBookings.find((booking) => booking.id === selectedBookingId) ?? null;

  const {
    saveBookingMutation,
    cancelBookingMutation,
    restoreStatusMutation,
    deleteBookingMutation,
    restoreBookingMutation,
  } = useBookingMutations({
    normalizedQuery,
    onBookingSaved: ({ booking, mode }) => {
      setSelectedDate(booking.date);
      setSelectedBookingId(booking.id);
      setCalendarView('day');
      setModalMode(null);

      if (mode === 'edit') {
        toast.success('Wizyta zaktualizowana', {
          description: `${booking.vehicle} zostala zapisana z nowymi danymi.`,
        });
        return;
      }

      setQuery('');
      toast.success('Dodano rezerwacje', {
        description: `${booking.vehicle} zostala dodana do harmonogramu.`,
      });
    },
    onBookingRestored: (restoredBooking) => {
      setSelectedDate(restoredBooking.date);
      setSelectedBookingId(restoredBooking.id);
      setCalendarView('day');
    },
  });

  const selectedRangeLabel = useMemo(
    () => getSelectedRangeLabel(calendarView, selectedDate, today),
    [calendarView, selectedDate, today],
  );
  const rangeLabelEyebrow = getRangeLabelEyebrow(calendarView);
  const shouldShowBookingDetails =
    calendarView === 'day' && selectedBooking !== null;
  const metrics = getBookingMetrics(visibleBookings, calendarView);

  const handleSaveBooking = (payload: Booking | NewBookingPayload) => {
    saveBookingMutation.mutate(payload);
  };

  const handleCancelBooking = () => {
    if (!selectedBooking || selectedBooking.status === 'Anulowana') {
      return;
    }

    const previousBooking = selectedBooking;

    cancelBookingMutation.mutate(
      { bookingId: selectedBooking.id },
      {
        onSuccess: (updatedBooking) => {
          setSelectedBookingId(updatedBooking.id);
          toast.warning('Wizyta anulowana', {
            description: `${updatedBooking.vehicle} zostala oznaczona jako anulowana.`,
            action: {
              label: 'Cofnij',
              onClick: () => {
                restoreStatusMutation.mutate({
                  bookingId: previousBooking.id,
                  status: previousBooking.status,
                });
              },
            },
          });
        },
      },
    );
  };

  const openDeleteConfirm = () => {
    if (!selectedBooking) {
      return;
    }

    setIsDeleteConfirmOpen(true);
  };

  const closeDeleteConfirm = () => {
    setIsDeleteConfirmOpen(false);
  };

  const handleDeleteBooking = () => {
    if (!selectedBooking) {
      return;
    }

    const bookingToDelete = selectedBooking;

    deleteBookingMutation.mutate(
      { bookingId: bookingToDelete.id },
      {
        onSuccess: () => {
          setSelectedBookingId(null);
          setModalMode(null);
          setIsDeleteConfirmOpen(false);
          closeMobileDetails();
          toast.error('Wizyta usunieta', {
            description: `${bookingToDelete.vehicle} zostala usunieta z harmonogramu.`,
            action: {
              label: 'Cofnij',
              onClick: () => {
                restoreBookingMutation.mutate(bookingToDelete);
              },
            },
          });
        },
      },
    );
  };

  const handleQueryChange = (value: string) => {
    setQuery(value);
  };

  const handleSelectedDateChange = (value: string) => {
    if (!value) {
      return;
    }

    setSelectedDate(value);
  };

  const shiftSelectedPeriod = (direction: -1 | 1) => {
    setSelectedDate((current) => {
      if (calendarView === 'month') {
        return shiftDateByMonths(current, direction);
      }

      if (calendarView === 'week') {
        return shiftDateByDays(current, direction * 7);
      }

      return shiftDateByDays(current, direction);
    });
  };

  const openCreateModal = () => {
    setModalMode('create');
  };

  const openEditModal = () => {
    if (!selectedBooking) {
      return;
    }

    closeMobileDetails();
    setModalMode('edit');
  };

  const closeModal = () => {
    setModalMode(null);
  };

  const closeBookingDetails = () => {
    if (returnTo) {
      navigate(returnTo);
      return;
    }

    setSelectedBookingId(null);
    closeMobileDetails();
  };

  const handleSelectBooking = (bookingId: string) => {
    const nextBooking = bookings.find((booking) => booking.id === bookingId);

    setSelectedBookingId(bookingId);

    if (nextBooking && calendarView !== 'day') {
      setSelectedDate(nextBooking.date);
      setCalendarView('day');
    }

    openDetailsForCurrentLayout();
    scrollPageToTop();
  };

  const handleSelectCalendarDate = (dateString: string) => {
    setSelectedDate(dateString);
    setCalendarView('day');
    scrollPageToTop();
  };

  return (
    <BookingsPageView
      metrics={metrics}
      visibleBookings={visibleBookings}
      bookings={bookings}
      selectedBooking={selectedBooking}
      selectedDate={selectedDate}
      selectedRangeLabel={selectedRangeLabel}
      rangeLabelEyebrow={rangeLabelEyebrow}
      query={query}
      calendarView={calendarView}
      modalMode={modalMode}
      bookingFormOptions={bookingFormOptions}
      isLoading={isLoading}
      hasLoadError={hasLoadError}
      onRetryLoad={() => {
        void Promise.all([
          bookingsQuery.refetch(),
          bookingFormOptionsQuery.refetch(),
        ]);
      }}
      shouldShowBookingDetails={shouldShowBookingDetails}
      isDesktopDetailsLayout={isDesktopDetailsLayout}
      isMobileDetailsOpen={isMobileDetailsOpen}
      isDeleteConfirmOpen={isDeleteConfirmOpen}
      onQueryChange={handleQueryChange}
      onCalendarViewChange={setCalendarView}
      onSelectedDateChange={handleSelectedDateChange}
      onPreviousPeriod={() => shiftSelectedPeriod(-1)}
      onNextPeriod={() => shiftSelectedPeriod(1)}
      onToday={() => setSelectedDate(today)}
      onCreateClick={openCreateModal}
      onSelectBooking={handleSelectBooking}
      onSelectCalendarDate={handleSelectCalendarDate}
      onEditClick={openEditModal}
      onCancelClick={handleCancelBooking}
      onDeleteClick={openDeleteConfirm}
      onCloseDetails={closeBookingDetails}
      onMobileDetailsOpenChange={(open) => {
        if (open) {
          setIsMobileDetailsOpen(true);
          return;
        }

        closeBookingDetails();
      }}
      onModalClose={closeModal}
      onSaveBooking={handleSaveBooking}
      onDeleteConfirmCancel={closeDeleteConfirm}
      onDeleteConfirm={handleDeleteBooking}
    />
  );
};
