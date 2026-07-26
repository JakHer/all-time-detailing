import type { Database } from '../../lib/database.types';

export type GalleryImage =
  Database['public']['Tables']['gallery_images']['Row'];
export type NewGalleryImage =
  Database['public']['Tables']['gallery_images']['Insert'];
export type UpdateGalleryImage =
  Database['public']['Tables']['gallery_images']['Update'];

export type GalleryImageWithRelations = GalleryImage & {
  vehicles: {
    id: string;
    make: string;
    model: string;
    registration: string;
    clients: {
      full_name: string;
    } | null;
  } | null;
  bookings: {
    id: string;
    scheduled_at: string;
    services: {
      name: string;
    } | null;
  } | null;
};
