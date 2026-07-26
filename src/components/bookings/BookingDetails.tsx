import {
  ImagePlus,
  MoreHorizontal,
  Pencil,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import type { Booking } from '../../features/bookings/types';
import { useGalleryImages } from '../../features/gallery/hooks';
import { GalleryUploadModal } from '../gallery/GalleryUploadModal';
import { CollapsibleDetailSection } from '../details';
import { ActionButton } from '../primitives/ActionButton';
import { DetailLinkRow } from '../details';
import { DetailCloseButton, DetailPanel, DetailPlaceholder } from '../details';
import { DetailSummaryChip } from '../details';
import { StatusBadge } from '../primitives/StatusBadge';

type BookingDetailsProps = {
  booking: Booking | undefined;
  onEditClick: () => void;
  onCancelClick: () => void;
  onDeleteClick: () => void;
  onCloseClick?: () => void;
  variant?: 'card' | 'sheet';
};

export const BookingDetails = ({
  booking,
  onEditClick,
  onCancelClick,
  onDeleteClick,
  onCloseClick,
  variant = 'card',
}: BookingDetailsProps) => {
  const navigate = useNavigate();
  const { data: allImages = [] } = useGalleryImages();
  const [isUploadModalOpen, setIsUploadModalOpen] = useState(false);
  const actionMenuRef = useRef<HTMLDetailsElement>(null);
  const isSheet = variant === 'sheet';
  const returnTo = booking
    ? encodeURIComponent(
        `/rezerwacje?booking=${booking.id}&date=${booking.date}`,
      )
    : '';

  useEffect(() => {
    actionMenuRef.current?.removeAttribute('open');
  }, [booking?.id]);

  if (!booking) {
    return (
      <DetailPlaceholder message="Wybierz rezerwacje z listy, aby zobaczyc szczegoly wizyty." />
    );
  }

  const isCancelled = booking.status === 'Anulowana';
  const bookingImages = allImages.filter(
    (img) => img.booking_id === booking.id,
  );
  const beforeImages = bookingImages.filter((img) => img.type === 'Before');
  const afterImages = bookingImages.filter((img) => img.type === 'After');
  const otherImages = bookingImages.filter(
    (img) => img.type !== 'Before' && img.type !== 'After',
  );

  const initialType =
    booking.status === 'Nowa' || booking.status === 'Potwierdzona'
      ? 'Before'
      : booking.status === 'W realizacji'
        ? 'WIP'
        : booking.status === 'Gotowa do odbioru'
          ? 'After'
          : 'Finished';
  const headerGapClassName = 'gap-3';
  const titleClassName = isSheet
    ? 'mt-1.5 wrap-break-word text-xl font-semibold tracking-[-0.04em] text-ink sm:text-2xl'
    : 'mt-1 wrap-break-word text-[1.65rem] font-semibold tracking-[-0.04em] text-ink';
  const metaClassName = isSheet
    ? 'mt-1.5 wrap-break-word text-xs text-stone-600'
    : 'mt-1.5 wrap-break-word text-xs text-stone-600';
  const serviceMetaClassName = 'mt-1 text-sm text-stone-600';

  return (
    <>
      <DetailPanel variant={variant}>
        {!isSheet && onCloseClick ? (
          <div className="mb-3 flex justify-end">
            <DetailCloseButton
              label="Zamknij szczegoly"
              onClick={onCloseClick}
            />
          </div>
        ) : null}

        <div
          className={`flex min-w-0 flex-col ${headerGapClassName} md:flex-row md:items-start md:justify-between`}
        >
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-600">
              Szczegoly wizyty
            </p>
            <h3 className={titleClassName}>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/pojazdy?vehicle=${booking.vehicleId}&returnTo=${returnTo}`,
                  )
                }
                className="text-left transition hover:text-accent-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400"
              >
                {booking.vehicle}
              </button>
            </h3>
            <p className={metaClassName}>
              <button
                type="button"
                onClick={() =>
                  navigate(
                    `/klienci?customer=${booking.clientId}&returnTo=${returnTo}`,
                  )
                }
                className="inline text-left transition hover:text-stone-800"
              >
                {booking.client}
              </button>{' '}
              | {booking.phone}
            </p>
            <p className={serviceMetaClassName}>{booking.service}</p>
          </div>

          <div className="flex max-w-full flex-col items-start gap-3 md:items-end">
            <div className="flex w-full items-center justify-between gap-3 md:w-auto md:justify-end">
              <StatusBadge status={booking.status} className="w-fit" />
            </div>
            <div className="flex w-full items-center gap-2 md:w-auto md:justify-end">
              <ActionButton
                icon={Pencil}
                variant="amber"
                className="h-10 px-3 text-xs"
                onClick={() => {
                  actionMenuRef.current?.removeAttribute('open');
                  onEditClick();
                }}
              >
                Edytuj
              </ActionButton>
              <details ref={actionMenuRef} className="group relative">
                <summary
                  className="flex h-10 w-10 cursor-pointer list-none items-center justify-center rounded-md border border-ink/10 bg-paper text-ink transition hover:border-ink/16 hover:bg-ink/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent-400 focus-visible:ring-offset-2 [&::-webkit-details-marker]:hidden"
                  aria-label="Wiecej akcji wizyty"
                  title="Wiecej akcji"
                >
                  <MoreHorizontal className="h-4.5 w-4.5" />
                </summary>
                <div className="absolute right-0 z-10 mt-2 w-44 overflow-hidden rounded-md border border-ink/10 bg-paper p-1 shadow-lg">
                  <button
                    type="button"
                    onClick={() => {
                      actionMenuRef.current?.removeAttribute('open');
                      onCancelClick();
                    }}
                    disabled={isCancelled}
                    className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-sm font-medium text-amber-800 transition hover:bg-amber-50 disabled:cursor-not-allowed disabled:opacity-45"
                  >
                    <XCircle className="h-4 w-4" />
                    Anuluj wizyte
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      actionMenuRef.current?.removeAttribute('open');
                      onDeleteClick();
                    }}
                    className="flex w-full items-center gap-2 rounded-sm px-3 py-2 text-left text-sm font-medium text-rose-800 transition hover:bg-rose-50"
                  >
                    <Trash2 className="h-4 w-4" />
                    Usun wizyte
                  </button>
                </div>
              </details>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap gap-2">
          <DetailSummaryChip label="Data" value={booking.date} />
          <DetailSummaryChip label="Godzina" value={booking.time} />
          <DetailSummaryChip label="Stanowisko" value={booking.bay} />
          <DetailSummaryChip label="Wartosc" value={booking.amount} />
          <DetailSummaryChip label="Rejestracja" value={booking.licensePlate} />
          {booking.vehicleDetails ? (
            <DetailSummaryChip label="Auto" value={booking.vehicleDetails} />
          ) : null}
        </div>

        <div className="mt-5 space-y-4">
          <div className="flex items-center justify-between gap-3">
            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-stone-500">
              Dokumentacja wizualna ({bookingImages.length})
            </p>
            <ActionButton
              icon={ImagePlus}
              variant="amber"
              className="h-9 px-3 text-xs"
              onClick={() => setIsUploadModalOpen(true)}
            >
              Dodaj zdjecie
            </ActionButton>
          </div>

          <CollapsibleDetailSection
            title="Dokumentacja wizualna"
            countLabel={`${bookingImages.length} zdjec`}
            defaultOpen={bookingImages.length > 0}
          >
            <div className="space-y-4">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-stone-600">
                      Przed usluga
                    </span>
                    <span className="text-[10px] text-stone-500">
                      {beforeImages.length} zdjec
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {beforeImages.length > 0 ? (
                      beforeImages.map((img) => (
                        <div
                          key={img.id}
                          className="group relative aspect-square overflow-hidden rounded-lg border border-ink/8 bg-paper"
                        >
                          <img
                            src={img.image_url}
                            alt="Przed"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                          />
                        </div>
                      ))
                    ) : (
                      <div className="col-span-2 flex h-24 items-center justify-center rounded-lg border border-dashed border-ink/10 bg-paper text-[11px] text-stone-500">
                        Brak zdjec "Przed"
                      </div>
                    )}
                  </div>
                </div>

                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-emerald-400/80">
                      Po usludze
                    </span>
                    <span className="text-[10px] text-stone-500">
                      {afterImages.length} zdjec
                    </span>
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {afterImages.length > 0 ? (
                      afterImages.map((img) => (
                        <div
                          key={img.id}
                          className="group relative aspect-square overflow-hidden rounded-lg border border-ink/8 bg-paper"
                        >
                          <img
                            src={img.image_url}
                            alt="Po"
                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                          />
                        </div>
                      ))
                    ) : (
                      <div className="col-span-2 flex h-24 items-center justify-center rounded-lg border border-dashed border-ink/10 bg-paper text-[11px] text-stone-500">
                        Brak zdjec "Po"
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {otherImages.length > 0 ? (
                <div className="space-y-3">
                  <span className="text-[11px] font-bold uppercase tracking-wider text-stone-500">
                    Pozostale zdjecia
                  </span>
                  <div className="flex flex-wrap gap-2">
                    {otherImages.map((img) => (
                      <div
                        key={img.id}
                        className="group relative h-16 w-16 overflow-hidden rounded-md border border-ink/8 bg-paper"
                      >
                        <img
                          src={img.image_url}
                          alt="Inne"
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-110"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>
          </CollapsibleDetailSection>
        </div>

        <CollapsibleDetailSection title="O kliencie">
          <div className="space-y-3">
            <DetailLinkRow
              label="Przejdz do klienta"
              description={`${booking.client} | ${booking.phone}`}
              onClick={() =>
                navigate(
                  `/klienci?customer=${booking.clientId}&returnTo=${returnTo}`,
                )
              }
            />
            {booking.clientNotes ? (
              <p className="wrap-break-word text-sm leading-6 text-stone-600">
                {booking.clientNotes}
              </p>
            ) : null}
          </div>
        </CollapsibleDetailSection>

        {booking.notes ? (
          <CollapsibleDetailSection title="Notatki zespolu">
            <p className="wrap-break-word text-sm leading-6 text-stone-600">
              {booking.notes}
            </p>
          </CollapsibleDetailSection>
        ) : null}
      </DetailPanel>

      <GalleryUploadModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        initialBookingId={booking.id}
        initialVehicleId={booking.vehicleId}
        initialType={initialType}
      />
    </>
  );
};
