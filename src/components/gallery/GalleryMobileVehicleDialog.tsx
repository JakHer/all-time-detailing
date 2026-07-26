import * as Dialog from '@radix-ui/react-dialog';
import { ChevronRight, Clock, X } from 'lucide-react';
import type { VehicleGallery } from './galleryTypes';

type GalleryMobileVehicleDialogProps = {
  open: boolean;
  vehicle: VehicleGallery | null;
  selectedRealizationId: string | null;
  onOpenChange: (open: boolean) => void;
  onSelectRealization: (realizationId: string) => void;
};

export const GalleryMobileVehicleDialog = ({
  open,
  vehicle,
  selectedRealizationId,
  onOpenChange,
  onSelectRealization,
}: GalleryMobileVehicleDialogProps) => {
  return (
    <Dialog.Root open={open && !!vehicle} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/72 backdrop-blur-sm sm:hidden" />
        <Dialog.Content className="fixed inset-0 z-60 flex h-dvh flex-col overflow-hidden bg-[#121314] outline-none sm:hidden">
          {vehicle ? (
            <>
              <div className="flex items-center justify-between gap-3 border-b border-white/8 px-4 pb-3 pt-[max(1rem,env(safe-area-inset-top))]">
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-400">
                    Biblioteka pojazdu
                  </p>
                  <p className="mt-1 truncate text-sm text-stone-400">
                    {vehicle.make} {vehicle.model} | {vehicle.registration}
                  </p>
                </div>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl border border-white/10 bg-white/6 text-stone-100 transition hover:border-white/16 hover:bg-white/10"
                    aria-label="Zamknij szczegoly pojazdu"
                  >
                    <X className="h-4.5 w-4.5" />
                  </button>
                </Dialog.Close>
              </div>

              <div className="flex-1 overflow-y-auto px-4 py-4 pb-[max(1rem,env(safe-area-inset-bottom))]">
                <article className="w-full max-w-full overflow-hidden rounded-3xl border border-white/10 bg-white/6 p-4 shadow-[0_30px_120px_rgba(0,0,0,0.35)]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <h3 className="wrap-break-word text-xl font-semibold tracking-[-0.04em] text-white">
                        {vehicle.make} {vehicle.model}
                      </h3>
                      <p className="mt-1 break-all text-sm text-stone-400">
                        {vehicle.clientName} | {vehicle.registration}
                      </p>
                    </div>
                    <div className="shrink-0 rounded-full border border-white/10 bg-white/6 px-3 py-1 text-[11px] text-stone-300">
                      {vehicle.totalPhotos} zdjec
                    </div>
                  </div>

                  <section className="mt-5 rounded-3xl border border-white/8 bg-black/18 p-4">
                    <div className="flex items-center gap-2 font-semibold text-white">
                      <Clock className="h-4.5 w-4.5 opacity-40" />
                      <h3 className="text-sm">Realizacje</h3>
                    </div>

                    <div className="mt-4 grid gap-2.5">
                      {vehicle.realizations.map((realization) => (
                        <button
                          key={realization.id}
                          type="button"
                          onClick={() => onSelectRealization(realization.id)}
                          className={`flex min-w-0 items-center gap-3 rounded-2xl border px-3 py-3 text-left transition ${
                            selectedRealizationId === realization.id
                              ? 'border-white/20 bg-white/10'
                              : 'border-white/8 bg-white/6 hover:border-white/16 hover:bg-white/10'
                          }`}
                        >
                          <div className="h-12 w-12 shrink-0 overflow-hidden rounded-2xl border border-white/10 bg-white/6">
                            <img
                              src={
                                realization.images.find(
                                  (image) => image.type === 'After',
                                )?.image_url ?? realization.images[0].image_url
                              }
                              alt={realization.title}
                              loading="lazy"
                              decoding="async"
                              draggable={false}
                              className="h-full w-full object-cover"
                            />
                          </div>
                          <div className="min-w-0 flex-1">
                            <p className="truncate text-sm font-medium text-white">
                              {realization.title}
                            </p>
                            <p className="mt-1 truncate text-xs text-stone-500">
                              {realization.date} | {realization.images.length}{' '}
                              zdjec
                            </p>
                          </div>
                          <ChevronRight className="h-4 w-4 shrink-0 text-white/50" />
                        </button>
                      ))}
                    </div>
                  </section>
                </article>
              </div>
            </>
          ) : null}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
