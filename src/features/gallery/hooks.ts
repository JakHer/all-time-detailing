import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { supabase } from '../../lib/supabase';
import {
  deleteGalleryImage,
  galleryKeys,
  getGalleryImages,
  uploadGalleryImage,
} from './api';
import type { GalleryImage, UpdateGalleryImage } from './types';

export const useGalleryImages = () => {
  return useQuery({
    queryKey: galleryKeys.lists(),
    queryFn: getGalleryImages,
  });
};

export const useUploadGalleryImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      file,
      metadata,
    }: {
      file: File;
      metadata: {
        booking_id?: string | null;
        vehicle_id?: string | null;
        type: GalleryImage['type'];
      };
    }) => uploadGalleryImage(file, metadata),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: galleryKeys.all });
    },
  });
};

export const useDeleteGalleryImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, storagePath }: { id: string; storagePath: string }) =>
      deleteGalleryImage(id, storagePath),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: galleryKeys.all });
    },
  });
};

export const useUpdateGalleryImage = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      id,
      is_featured,
      ...updates
    }: UpdateGalleryImage & { id: string }) => {
      const { data: currentImage, error: fetchError } = await supabase
        .from('gallery_images')
        .select('vehicle_id, image_url')
        .eq('id', id)
        .single();

      if (fetchError) throw fetchError;

      const { data, error } = await supabase
        .from('gallery_images')
        .update({ is_featured, ...updates })
        .eq('id', id)
        .select()
        .single();

      if (error) throw error;

      if (is_featured && currentImage.vehicle_id) {
        await supabase
          .from('gallery_images')
          .update({ is_featured: false })
          .eq('vehicle_id', currentImage.vehicle_id)
          .neq('id', id);

        await supabase
          .from('vehicles')
          .update({ featured_image_url: currentImage.image_url })
          .eq('id', currentImage.vehicle_id);
      } else if (is_featured === false && currentImage.vehicle_id) {
        const { data: vehicle } = await supabase
          .from('vehicles')
          .select('featured_image_url')
          .eq('id', currentImage.vehicle_id)
          .single();

        if (vehicle?.featured_image_url === currentImage.image_url) {
          await supabase
            .from('vehicles')
            .update({ featured_image_url: null })
            .eq('id', currentImage.vehicle_id);
        }
      }

      return data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: galleryKeys.all });
      queryClient.invalidateQueries({ queryKey: ['vehicles'] });
    },
  });
};
