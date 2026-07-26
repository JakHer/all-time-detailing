import * as Dialog from '@radix-ui/react-dialog';
import { Minus, Plus, X } from 'lucide-react';
import type { GalleryImageWithRelations } from '../../lib/gallery';
import { GalleryImageThumbnail } from './GalleryImageThumbnail';
import type {
  Realization,
  RealizationImageBuckets,
  VehicleGallery,
} from './galleryTypes';

type GalleryRealizationPreviewDialogProps = {
  open: boolean;
  realization: Realization | null;
  vehicle: VehicleGallery | null;
  selectedPreviewImage: GalleryImageWithRelations | null;
  previewZoom: number;
  buckets: RealizationImageBuckets;
  onOpenChange: (open: boolean) => void;
  onOpenPreview: (imageId: string) => void;
  onPreviewZoomIn: () => void;
  onPreviewZoomOut: () => void;
  onResetPreviewZoom: () => void;
  onToggleFeatured: (imageId: string, currentFeatured: boolean) => void;
  onDeleteImage: (imageId: string, storagePath: string) => void;
};

export const GalleryRealizationPreviewDialog = ({
  open,
  realization,
  vehicle,
  selectedPreviewImage,
  previewZoom,
  buckets,
  onOpenChange,
  onOpenPreview,
  onPreviewZoomIn,
  onPreviewZoomOut,
  onResetPreviewZoom,
  onToggleFeatured,
  onDeleteImage,
}: GalleryRealizationPreviewDialogProps) => {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 animate-in fade-in bg-black/92 backdrop-blur-sm transition-all duration-150" />
        <Dialog.Content className="fixed inset-0 z-50 flex h-dvh flex-col overflow-hidden bg-[#0d0e10] outline-none">
          <div className="flex-1 overflow-y-auto px-4 pb-[max(1rem,env(safe-area-inset-bottom))] pt-[max(1rem,env(safe-area-inset-top))] sm:px-8">
            <div className="mx-auto w-full max-w-6xl">
              <div className="mb-6 flex items-start justify-between gap-4 border-b border-white/8 pb-4 sm:mb-8 sm:gap-6">
                <div>
                  <div className="flex items-center gap-3">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9px] font-bold uppercase tracking-wider sm:px-3 sm:py-1 sm:text-[10px] ${
                        realization?.isIndependent
                          ? 'bg-blue-500/20 text-blue-400'
                          : 'bg-amber-500/20 text-amber-400'
                      }`}
                    >
                      {realization?.isIndependent ? 'Projekt' : 'Realizacja'}
                    </span>
                    <span className="text-xs text-stone-500 sm:text-sm">
                      {realization?.date}
                    </span>
                  </div>
                  <h2 className="mt-2 text-2xl font-semibold text-white sm:mt-3 sm:text-4xl">
                    {realization?.title}
                  </h2>
                  <p className="mt-1 text-sm text-stone-400 sm:mt-2 sm:text-xl">
                    {vehicle?.make} {vehicle?.model} ({vehicle?.registration})
                  </p>
                </div>
                <Dialog.Close className="rounded-full bg-white/5 p-2 text-stone-400 transition-colors hover:bg-white/10 hover:text-white sm:p-3">
                  <X className="h-5 w-5 sm:h-6 sm:w-6" />
                </Dialog.Close>
              </div>

              {selectedPreviewImage ? (
                <PreviewImagePanel
                  image={selectedPreviewImage}
                  previewZoom={previewZoom}
                  onPreviewZoomIn={onPreviewZoomIn}
                  onPreviewZoomOut={onPreviewZoomOut}
                  onResetPreviewZoom={onResetPreviewZoom}
                />
              ) : null}

              <div className="mt-8 grid gap-12 pb-20">
                {realization?.isIndependent ? (
                  <ThumbnailSection
                    title="Wszystkie zdjecia projektu"
                    images={realization.images}
                    selectedPreviewImageId={selectedPreviewImage?.id ?? null}
                    onOpenPreview={onOpenPreview}
                    onToggleFeatured={onToggleFeatured}
                    onDeleteImage={onDeleteImage}
                    className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4"
                  />
                ) : (
                  <>
                    <div className="grid gap-12 lg:grid-cols-2">
                      <ThumbnailSection
                        title="Przed usluga"
                        titleClassName="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-amber-200/60"
                        titleDotClassName="bg-amber-400"
                        images={buckets.beforeImages}
                        selectedPreviewImageId={
                          selectedPreviewImage?.id ?? null
                        }
                        emptyLabel='Brak zdjec "Przed"'
                        onOpenPreview={onOpenPreview}
                        onToggleFeatured={onToggleFeatured}
                        onDeleteImage={onDeleteImage}
                        className="grid grid-cols-2 gap-4"
                        emptyClassName="col-span-2"
                      />

                      <ThumbnailSection
                        title="Po usludze"
                        titleClassName="flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-emerald-400/60"
                        titleDotClassName="bg-emerald-400"
                        images={buckets.afterImages}
                        selectedPreviewImageId={
                          selectedPreviewImage?.id ?? null
                        }
                        emptyLabel='Brak zdjec "Po"'
                        onOpenPreview={onOpenPreview}
                        onToggleFeatured={onToggleFeatured}
                        onDeleteImage={onDeleteImage}
                        className="grid grid-cols-2 gap-4"
                        emptyClassName="col-span-2"
                      />
                    </div>

                    {buckets.otherImages.length > 0 ? (
                      <ThumbnailSection
                        title="Inne zdjecia dokumentacji"
                        images={buckets.otherImages}
                        selectedPreviewImageId={
                          selectedPreviewImage?.id ?? null
                        }
                        onOpenPreview={onOpenPreview}
                        onToggleFeatured={onToggleFeatured}
                        onDeleteImage={onDeleteImage}
                        className="grid grid-cols-2 gap-4 sm:grid-cols-4 lg:grid-cols-6"
                      />
                    ) : null}
                  </>
                )}
              </div>
            </div>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};

type PreviewImagePanelProps = {
  image: GalleryImageWithRelations;
  previewZoom: number;
  onPreviewZoomIn: () => void;
  onPreviewZoomOut: () => void;
  onResetPreviewZoom: () => void;
};

const PreviewImagePanel = ({
  image,
  previewZoom,
  onPreviewZoomIn,
  onPreviewZoomOut,
  onResetPreviewZoom,
}: PreviewImagePanelProps) => {
  return (
    <section className="rounded-4xl border border-white/10 bg-white/5 p-4 shadow-[0_20px_80px_rgba(0,0,0,0.35)]">
      <div className="mb-4 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.18em] text-amber-200">
            Podglad zdjecia
          </p>
          <p className="mt-2 text-sm text-stone-400">
            Klikaj miniatury nizej, aby plynnie przelaczac zdjecia bez
            przeladowywania calego modala.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={onPreviewZoomOut}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/6 text-white transition hover:border-white/16 hover:bg-white/10"
            aria-label="Pomniejsz zdjecie"
          >
            <Minus className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onResetPreviewZoom}
            className="rounded-2xl border border-white/10 bg-white/6 px-4 py-2 text-sm font-medium text-white transition hover:border-white/16 hover:bg-white/10"
          >
            {Math.round(previewZoom * 100)}%
          </button>
          <button
            type="button"
            onClick={onPreviewZoomIn}
            className="flex h-10 w-10 items-center justify-center rounded-2xl border border-white/10 bg-white/6 text-white transition hover:border-white/16 hover:bg-white/10"
            aria-label="Powieksz zdjecie"
          >
            <Plus className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="flex min-h-105 items-center justify-center overflow-hidden rounded-3xl border border-white/10 bg-black/30 p-4">
        <img
          key={image.id}
          src={image.image_url}
          alt={image.type || 'Zdjecie realizacji'}
          decoding="async"
          draggable={false}
          className="max-h-[70vh] w-auto max-w-full select-none object-contain transition-transform duration-200 ease-out"
          style={{
            transform: `scale(${previewZoom})`,
            transformOrigin: 'center center',
          }}
        />
      </div>
    </section>
  );
};

type ThumbnailSectionProps = {
  title: string;
  images: GalleryImageWithRelations[];
  selectedPreviewImageId: string | null;
  onOpenPreview: (imageId: string) => void;
  onToggleFeatured: (imageId: string, currentFeatured: boolean) => void;
  onDeleteImage: (imageId: string, storagePath: string) => void;
  className: string;
  titleClassName?: string;
  titleDotClassName?: string;
  emptyLabel?: string;
  emptyClassName?: string;
};

const ThumbnailSection = ({
  title,
  images,
  selectedPreviewImageId,
  onOpenPreview,
  onToggleFeatured,
  onDeleteImage,
  className,
  titleClassName = 'text-xs font-bold uppercase tracking-[0.2em] text-stone-500',
  titleDotClassName,
  emptyLabel,
  emptyClassName = '',
}: ThumbnailSectionProps) => {
  return (
    <div className="space-y-6">
      <h3 className={titleClassName}>
        {titleDotClassName ? (
          <div className={`h-1.5 w-1.5 rounded-full ${titleDotClassName}`} />
        ) : null}
        {title}
      </h3>
      <div className={className}>
        {images.map((image) => (
          <GalleryImageThumbnail
            key={image.id}
            image={image}
            isActive={selectedPreviewImageId === image.id}
            onOpenPreview={() => onOpenPreview(image.id)}
            onToggleFeatured={() =>
              onToggleFeatured(image.id, image.is_featured)
            }
            onDelete={() => onDeleteImage(image.id, image.storage_path)}
          />
        ))}
        {images.length === 0 && emptyLabel ? (
          <div
            className={`${emptyClassName} flex items-center justify-center rounded-3xl border border-dashed border-white/10 py-8 text-xs text-stone-500`}
          >
            {emptyLabel}
          </div>
        ) : null}
      </div>
    </div>
  );
};
