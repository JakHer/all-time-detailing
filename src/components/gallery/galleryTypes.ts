import type { GalleryImageWithRelations } from '../../features/gallery/types';

export type Realization = {
  id: string;
  title: string;
  date: string;
  images: GalleryImageWithRelations[];
  isIndependent: boolean;
};

export type RealizationImageBuckets = {
  beforeImages: GalleryImageWithRelations[];
  afterImages: GalleryImageWithRelations[];
  otherImages: GalleryImageWithRelations[];
};

export type VehicleGallery = {
  id: string;
  make: string;
  model: string;
  registration: string;
  clientName: string;
  realizations: Realization[];
  totalPhotos: number;
  featuredImageUrl?: string;
};
