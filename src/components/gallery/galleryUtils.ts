import type { GalleryImageWithRelations } from '../../features/gallery/types';
import type {
  Realization,
  RealizationImageBuckets,
  VehicleGallery,
} from './galleryTypes';

export const createVehicleGalleries = (
  images: GalleryImageWithRelations[],
  query: string,
) => {
  const vehicleMap: Record<string, VehicleGallery> = {};

  images.forEach((image) => {
    const vehicle = image.vehicles;
    if (!vehicle) return;

    if (!vehicleMap[vehicle.id]) {
      vehicleMap[vehicle.id] = {
        id: vehicle.id,
        make: vehicle.make,
        model: vehicle.model,
        registration: vehicle.registration,
        clientName: vehicle.clients?.full_name ?? 'Brak klienta',
        realizations: [],
        totalPhotos: 0,
      };
    }

    vehicleMap[vehicle.id].totalPhotos += 1;

    if (image.is_featured) {
      vehicleMap[vehicle.id].featuredImageUrl = image.image_url;
    }

    const realizationId = image.booking_id || `independent-${vehicle.id}`;
    let realization = vehicleMap[vehicle.id].realizations.find(
      (entry) => entry.id === realizationId,
    );

    if (!realization) {
      const hasBooking = Boolean(image.bookings);
      const referenceDate = image.bookings?.scheduled_at ?? image.created_at;

      realization = {
        id: realizationId,
        title: hasBooking
          ? (image.bookings?.services?.name ?? 'Usluga')
          : 'Portfolio',
        date: new Date(referenceDate).toLocaleDateString('pl-PL'),
        images: [],
        isIndependent: !hasBooking,
      };

      vehicleMap[vehicle.id].realizations.push(realization);
    }

    realization.images.push(image);
  });

  return Object.values(vehicleMap)
    .map((vehicleGallery) => {
      vehicleGallery.realizations.sort((left, right) => {
        const leftDate = new Date(
          left.images[0].bookings?.scheduled_at ?? left.images[0].created_at,
        ).getTime();
        const rightDate = new Date(
          right.images[0].bookings?.scheduled_at ?? right.images[0].created_at,
        ).getTime();

        return rightDate - leftDate;
      });

      if (
        !vehicleGallery.featuredImageUrl &&
        vehicleGallery.realizations.length > 0
      ) {
        vehicleGallery.featuredImageUrl =
          vehicleGallery.realizations[0].images.find(
            (image) => image.type === 'After',
          )?.image_url ?? vehicleGallery.realizations[0].images[0].image_url;
      }

      return vehicleGallery;
    })
    .filter((vehicleGallery) =>
      matchesVehicleGallerySearch(vehicleGallery, query),
    );
};

export const getRealizationImageBuckets = (
  realization: Realization | null,
): RealizationImageBuckets => {
  const realizationImages = realization?.images ?? [];

  return {
    beforeImages: realizationImages.filter((image) => image.type === 'Before'),
    afterImages: realizationImages.filter((image) => image.type === 'After'),
    otherImages: realizationImages.filter(
      (image) => image.type !== 'Before' && image.type !== 'After',
    ),
  };
};

export const getPreviewImages = (
  realization: Realization | null,
  buckets: RealizationImageBuckets,
) => {
  if (!realization) {
    return [] as GalleryImageWithRelations[];
  }

  if (realization.isIndependent) {
    return realization.images;
  }

  return [
    ...buckets.beforeImages,
    ...buckets.afterImages,
    ...buckets.otherImages,
  ];
};

const matchesVehicleGallerySearch = (
  vehicleGallery: VehicleGallery,
  query: string,
) => {
  const searchValue = query.toLowerCase().trim();
  if (!searchValue) return true;

  return (
    vehicleGallery.make.toLowerCase().includes(searchValue) ||
    vehicleGallery.model.toLowerCase().includes(searchValue) ||
    vehicleGallery.registration.toLowerCase().includes(searchValue) ||
    vehicleGallery.clientName.toLowerCase().includes(searchValue)
  );
};
