import { Star, Trash2 } from 'lucide-react';
import type { GalleryImageWithRelations } from '../../features/gallery/types';

type GalleryImageThumbnailProps = {
  image: GalleryImageWithRelations;
  isActive: boolean;
  onOpenPreview: () => void;
  onToggleFeatured: () => void;
  onDelete: () => void;
};

export const GalleryImageThumbnail = ({
  image,
  isActive,
  onOpenPreview,
  onToggleFeatured,
  onDelete,
}: GalleryImageThumbnailProps) => {
  return (
    <button
      type="button"
      onClick={onOpenPreview}
      className={`group relative aspect-square overflow-hidden rounded-lg border bg-ink/5 text-left ring-1 transition ${
        isActive
          ? 'border-accent-200/40 ring-accent-200/30'
          : 'border-ink/10 ring-ink/5 hover:border-ink/20'
      }`}
    >
      <img
        src={image.image_url}
        alt={image.type || 'Zdjecie realizacji'}
        loading="lazy"
        decoding="async"
        draggable={false}
        className="h-full w-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
      />
      <div className="absolute inset-0 bg-paper/30 opacity-0 transition-opacity group-hover:opacity-100" />

      <div className="absolute inset-0 flex items-center justify-center gap-2 opacity-0 transition-all duration-150 group-hover:opacity-100">
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onToggleFeatured();
          }}
          className={`flex h-10 w-10 items-center justify-center rounded-lg backdrop-blur-md transition ${
            image.is_featured
              ? 'bg-accent-400 text-paper'
              : 'bg-ink/10 text-ink hover:bg-ink/20'
          }`}
          title="Ustaw jako glowne zdjecie pojazdu"
        >
          <Star
            className={`h-5 w-5 ${image.is_featured ? 'fill-current' : ''}`}
          />
        </button>
        <button
          type="button"
          onClick={(event) => {
            event.stopPropagation();
            onDelete();
          }}
          className="flex h-10 w-10 items-center justify-center rounded-lg bg-red-500/20 text-red-400 backdrop-blur-md transition hover:bg-red-500/40"
          title="Usun zdjecie"
        >
          <Trash2 className="h-5 w-5" />
        </button>
      </div>

      {image.is_featured ? (
        <div className="absolute right-3 top-3 flex h-6 w-6 items-center justify-center rounded-full bg-accent-400 text-paper shadow-[0_1px_2px_rgba(31,41,51,0.08)]">
          <Star className="h-3 w-3 fill-current" />
        </div>
      ) : null}
    </button>
  );
};
