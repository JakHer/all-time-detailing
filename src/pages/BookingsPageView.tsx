import { BookingDetails } from '../components/bookings/BookingDetails';
import { BookingList } from '../components/bookings/BookingList';
import { BookingModal } from '../components/bookings/BookingModal';
import {
  BookingToolbar,
  type BookingCalendarView,
} from '../components/bookings/BookingToolbar';
import { BookingMonthView } from '../components/bookings/BookingMonthView';
import { BookingWeekView } from '../components/bookings/BookingWeekView';
import { MobilePageHeader } from '../components/common/MobilePageHeader';
import { PageIntro } from '../components/common/PageIntro';
import { ListSkeleton } from '../components/entity/ListSkeleton';
import { MasterDetailLayout } from '../components/layout/MasterDetailLayout';
import { MobileDetailSheet } from '../components/layout/MobileDetailSheet';
import { ConfirmDialog } from '../components/primitives';
import { OperationalState } from '../components/common/OperationalState';
import { Skeleton } from '../components/primitives';
import type { Booking } from '../features/bookings/types';
import type { BookingFormOptions } from '../features/bookings/types';
import { getMobileBookingTitle } from './bookingsPageUtils';

type ModalMode = 'create' | 'edit' | null;
type NewBookingPayload = Omit<Booking, 'id'>;

type BookingsPageViewProps = {
  metrics: { label: string; value: string }[];
  visibleBookings: Booking[];
  bookings: Booking[];
  selectedBooking: Booking | null;
  selectedDate: string;
  selectedRangeLabel: string;
  rangeLabelEyebrow: string;
  query: string;
  calendarView: BookingCalendarView;
  modalMode: ModalMode;
  bookingFormOptions: BookingFormOptions;
  isLoading: boolean;
  hasLoadError: boolean;
  onRetryLoad: () => void;
  shouldShowBookingDetails: boolean;
  isDesktopDetailsLayout: boolean;
  isMobileDetailsOpen: boolean;
  isDeleteConfirmOpen: boolean;
  onQueryChange: (value: string) => void;
  onCalendarViewChange: (calendarView: BookingCalendarView) => void;
  onSelectedDateChange: (value: string) => void;
  onPreviousPeriod: () => void;
  onNextPeriod: () => void;
  onToday: () => void;
  onCreateClick: () => void;
  onSelectBooking: (bookingId: string) => void;
  onSelectCalendarDate: (dateString: string) => void;
  onEditClick: () => void;
  onCancelClick: () => void;
  onDeleteClick: () => void;
  onCloseDetails: () => void;
  onMobileDetailsOpenChange: (open: boolean) => void;
  onModalClose: () => void;
  onSaveBooking: (booking: Booking | NewBookingPayload) => void;
  onDeleteConfirmCancel: () => void;
  onDeleteConfirm: () => void;
};

export const BookingsPageView = ({
  metrics,
  visibleBookings,
  bookings,
  selectedBooking,
  selectedDate,
  selectedRangeLabel,
  rangeLabelEyebrow,
  query,
  calendarView,
  modalMode,
  bookingFormOptions,
  isLoading,
  hasLoadError,
  onRetryLoad,
  shouldShowBookingDetails,
  isDesktopDetailsLayout,
  isMobileDetailsOpen,
  isDeleteConfirmOpen,
  onQueryChange,
  onCalendarViewChange,
  onSelectedDateChange,
  onPreviousPeriod,
  onNextPeriod,
  onToday,
  onCreateClick,
  onSelectBooking,
  onSelectCalendarDate,
  onEditClick,
  onCancelClick,
  onDeleteClick,
  onCloseDetails,
  onMobileDetailsOpenChange,
  onModalClose,
  onSaveBooking,
  onDeleteConfirmCancel,
  onDeleteConfirm,
}: BookingsPageViewProps) => {
  return (
    <>
      <div className="hidden sm:block">
        <PageIntro
          eyebrow="Rezerwacje"
          title="Kalendarz"
          summary={metrics[0]}
        />
      </div>

      <MobilePageHeader
        eyebrow="Rezerwacje"
        title={getMobileBookingTitle(calendarView)}
        chips={[
          `${visibleBookings.length} wizyt`,
          `${
            visibleBookings.filter(
              (booking) => booking.status === 'W realizacji',
            ).length
          } w realizacji`,
        ]}
      />

      <BookingToolbar
        query={query}
        onQueryChange={onQueryChange}
        calendarView={calendarView}
        onCalendarViewChange={onCalendarViewChange}
        selectedDate={selectedDate}
        selectedRangeLabel={selectedRangeLabel}
        rangeLabelEyebrow={rangeLabelEyebrow}
        onSelectedDateChange={onSelectedDateChange}
        onPreviousPeriod={onPreviousPeriod}
        onNextPeriod={onNextPeriod}
        onToday={onToday}
        onCreateClick={onCreateClick}
      />

      <MasterDetailLayout
        showDetails={shouldShowBookingDetails}
        list={
          isLoading && bookings.length === 0 ? (
            <ListSkeleton count={4} itemClassName="h-30 rounded-lg" />
          ) : hasLoadError ? (
            <OperationalState
              variant="error"
              title="Nie udalo sie pobrac rezerwacji"
              description="Sprawdz polaczenie i sprobuj ponownie."
              onRetry={onRetryLoad}
            />
          ) : calendarView === 'week' ? (
            <BookingWeekView
              bookings={visibleBookings}
              selectedBookingId={selectedBooking?.id ?? null}
              selectedDate={selectedDate}
              onSelect={onSelectBooking}
              onDaySelect={onSelectCalendarDate}
            />
          ) : calendarView === 'month' ? (
            <BookingMonthView
              bookings={visibleBookings}
              selectedDate={selectedDate}
              onDaySelect={onSelectCalendarDate}
            />
          ) : (
            <BookingList
              bookings={visibleBookings}
              selectedBookingId={selectedBooking?.id ?? null}
              onSelect={onSelectBooking}
            />
          )
        }
        details={
          isLoading ? (
            <Skeleton className="h-100 rounded-lg" />
          ) : (
            <BookingDetails
              booking={selectedBooking ?? undefined}
              onEditClick={onEditClick}
              onCancelClick={onCancelClick}
              onDeleteClick={onDeleteClick}
              onCloseClick={onCloseDetails}
            />
          )
        }
      />

      <MobileDetailSheet
        open={
          !isDesktopDetailsLayout &&
          calendarView === 'day' &&
          isMobileDetailsOpen &&
          !!selectedBooking
        }
        onOpenChange={onMobileDetailsOpenChange}
        eyebrow="Szczegoly wizyty"
        title={selectedBooking?.vehicle ?? 'Wybrana rezerwacja'}
        closeLabel="Zamknij szczegoly wizyty"
      >
        <BookingDetails
          booking={selectedBooking ?? undefined}
          onEditClick={onEditClick}
          onCancelClick={onCancelClick}
          onDeleteClick={onDeleteClick}
          onCloseClick={onCloseDetails}
          variant="sheet"
        />
      </MobileDetailSheet>

      {modalMode ? (
        <BookingModal
          mode={modalMode}
          booking={
            modalMode === 'edit' ? (selectedBooking ?? undefined) : undefined
          }
          clients={bookingFormOptions.clients}
          vehicles={bookingFormOptions.vehicles}
          services={bookingFormOptions.services}
          onClose={onModalClose}
          onSave={onSaveBooking}
        />
      ) : null}

      {isDeleteConfirmOpen && selectedBooking ? (
        <ConfirmDialog
          title="Usunac te wizyte?"
          description={`Ta akcja usunie z harmonogramu wizyte dla ${selectedBooking.vehicle}. Nadal bedzie mozna ja cofnac z toastu przez krotki moment.`}
          confirmLabel="Usun wizyte"
          tone="danger"
          onCancel={onDeleteConfirmCancel}
          onConfirm={onDeleteConfirm}
        />
      ) : null}
    </>
  );
};
