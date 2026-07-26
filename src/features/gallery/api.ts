import { supabase } from '../../lib/supabase';
import type { GalleryImage, GalleryImageWithRelations } from './types';

export const galleryKeys = {
  all: ['gallery'] as const,
  lists: () => [...galleryKeys.all, 'list'] as const,
  list: (filters: unknown) => [...galleryKeys.lists(), { filters }] as const,
  details: () => [...galleryKeys.all, 'detail'] as const,
  detail: (id: string) => [...galleryKeys.details(), id] as const,
};

export const getGalleryImages = async (): Promise<
  GalleryImageWithRelations[]
> => {
  const { data, error } = await supabase
    .from('gallery_images')
    .select(
      `
      *,
      vehicles (
        id,
        make,
        model,
        registration,
        clients (
          full_name
        )
      ),
      bookings (
        id,
        scheduled_at,
        services (
          name
        )
      )
    `,
    )
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as unknown as GalleryImageWithRelations[];
};

export const uploadGalleryImage = async (
  file: File,
  metadata: {
    booking_id?: string | null;
    vehicle_id?: string | null;
    type: GalleryImage['type'];
  },
): Promise<GalleryImage> => {
  const fileExt = file.name.split('.').pop();
  const fileName = `${Math.random().toString(36).substring(2)}.${fileExt}`;
  const filePath = `${fileName}`;

  const { error: uploadError } = await supabase.storage
    .from('gallery')
    .upload(filePath, file);

  if (uploadError) {
    throw uploadError;
  }

  const {
    data: { publicUrl },
  } = supabase.storage.from('gallery').getPublicUrl(filePath);

  const { data, error: dbError } = await supabase
    .from('gallery_images')
    .insert({
      booking_id: metadata.booking_id,
      vehicle_id: metadata.vehicle_id,
      type: metadata.type,
      storage_path: filePath,
      image_url: publicUrl,
    })
    .select()
    .single();

  if (dbError) {
    await supabase.storage.from('gallery').remove([filePath]);
    throw dbError;
  }

  return data;
};

export const deleteGalleryImage = async (
  id: string,
  storagePath: string,
): Promise<void> => {
  const { error: storageError } = await supabase.storage
    .from('gallery')
    .remove([storagePath]);

  if (storageError) {
    throw storageError;
  }

  const { error: dbError } = await supabase
    .from('gallery_images')
    .delete()
    .eq('id', id);

  if (dbError) {
    throw dbError;
  }
};
