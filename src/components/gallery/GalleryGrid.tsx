import { useEffect, useMemo, useState } from 'react';
import { toast } from 'sonner';
import { OperationalState } from '../common/OperationalState';
import {
  useDeleteGalleryImage,
  useGalleryImages,
  useUpdateGalleryImage,
} from '../../features/gallery/hooks';
import { scrollPageToTop } from '../../lib/scroll';
import { ListSkeleton } from '../entity/ListSkeleton';
import { MasterDetailLayout } from '../layout/MasterDetailLayout';
import { Skeleton } from '../primitives/Skeleton';
import { GalleryMobileVehicleDialog } from './GalleryMobileVehicleDialog';
import { GalleryRealizationPreviewDialog } from './GalleryRealizationPreviewDialog';
import { GalleryVehicleDetails } from './GalleryVehicleDetails';
import { GalleryVehicleList } from './GalleryVehicleList';
import {
  createVehicleGalleries,
  getPreviewImages,
  getRealizationImageBuckets,
} from './galleryUtils';

export const GalleryGrid = ({ query }: { query: string }) => {
  const { data: images = [], isLoading, isError, refetch } = useGalleryImages();
  const [visibleVehicleCount, setVisibleVehicleCount] = useState(10);
  const [selectedVehicleId, setSelectedVehicleId] = useState<string | null>(
    null,
  );
  const [isMobileVehicleOpen, setIsMobileVehicleOpen] = useState(false);
  const [selectedRealizationId, setSelectedRealizationId] = useState<
    string | null
  >(null);
  const [selectedPreviewImageId, setSelectedPreviewImageId] = useState<
    string | null
  >(null);
  const [previewZoom, setPreviewZoom] = useState(1);
  const updateMutation = useUpdateGalleryImage();
  const deleteMutation = useDeleteGalleryImage();

  const vehicleGalleries = useMemo(
    () => createVehicleGalleries(images, query),
    [images, query],
  );

  useEffect(() => {
    setVisibleVehicleCount(10);
  }, [query]);

  const visibleVehicleGalleries = useMemo(
    () => vehicleGalleries.slice(0, visibleVehicleCount),
    [vehicleGalleries, visibleVehicleCount],
  );

  const selectedVehicle = useMemo(
    () =>
      vehicleGalleries.find((vehicle) => vehicle.id === selectedVehicleId) ??
      null,
    [selectedVehicleId, vehicleGalleries],
  );

  const selectedRealization = useMemo(() => {
    if (!selectedVehicle || !selectedRealizationId) {
      return null;
    }

    return (
      selectedVehicle.realizations.find(
        (realization) => realization.id === selectedRealizationId,
      ) ?? null
    );
  }, [selectedRealizationId, selectedVehicle]);

  const realizationBuckets = useMemo(
    () => getRealizationImageBuckets(selectedRealization),
    [selectedRealization],
  );

  const previewImages = useMemo(
    () => getPreviewImages(selectedRealization, realizationBuckets),
    [realizationBuckets, selectedRealization],
  );

  const selectedPreviewImage = useMemo(() => {
    if (!selectedPreviewImageId) {
      return previewImages[0] ?? null;
    }

    return (
      previewImages.find((image) => image.id === selectedPreviewImageId) ??
      previewImages[0] ??
      null
    );
  }, [previewImages, selectedPreviewImageId]);

  useEffect(() => {
    if (selectedRealization?.images.length) {
      const preferredImage =
        selectedRealization.images.find((image) => image.type === 'After') ??
        selectedRealization.images[0];
      setSelectedPreviewImageId(preferredImage.id);
      setPreviewZoom(1);
      return;
    }

    setSelectedPreviewImageId(null);
    setPreviewZoom(1);
  }, [selectedRealization]);

  const handleToggleFeatured = async (
    imageId: string,
    currentFeatured: boolean,
  ) => {
    try {
      await updateMutation.mutateAsync({
        id: imageId,
        is_featured: !currentFeatured,
      });
      toast.success(
        !currentFeatured
          ? 'Ustawiono jako glowne zdjecie pojazdu'
          : 'Usunieto wyroznienie',
      );
    } catch {
      toast.error('Blad podczas aktualizacji zdjecia');
    }
  };

  const handleDeleteImage = async (id: string, path: string) => {
    if (!confirm('Czy na pewno chcesz usunac to zdjecie?')) return;

    try {
      await deleteMutation.mutateAsync({ id, storagePath: path });
      toast.success('Zdjecie zostalo usuniete');
    } catch {
      toast.error('Blad podczas usuwania zdjecia');
    }
  };

  const handlePreviewOpen = (imageId: string) => {
    setSelectedPreviewImageId(imageId);
    setPreviewZoom(1);
  };

  const handlePreviewZoomIn = () => {
    setPreviewZoom((currentZoom) =>
      Math.min(3, Number((currentZoom + 0.25).toFixed(2))),
    );
  };

  const handlePreviewZoomOut = () => {
    setPreviewZoom((currentZoom) =>
      Math.max(1, Number((currentZoom - 0.25).toFixed(2))),
    );
  };

  const resetPreviewZoom = () => {
    setPreviewZoom(1);
  };

  const handleVehicleSelect = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
    setIsMobileVehicleOpen(true);
    scrollPageToTop();
  };

  const handleVehicleDetailsClose = () => {
    setSelectedVehicleId(null);
    setSelectedRealizationId(null);
    setSelectedPreviewImageId(null);
  };

  const handleMobileRealizationSelect = (realizationId: string) => {
    setIsMobileVehicleOpen(false);
    setSelectedRealizationId(realizationId);
  };

  if (isLoading) {
    return (
      <MasterDetailLayout
        showDetails
        list={<ListSkeleton itemClassName="h-24 rounded-lg" />}
        details={<Skeleton className="h-full rounded-lg" />}
      />
    );
  }

  if (isError) {
    return (
      <OperationalState
        variant="error"
        title="Nie udalo sie pobrac galerii"
        description="Sprawdz polaczenie i sprobuj ponownie."
        onRetry={() => void refetch()}
      />
    );
  }

  return (
    <>
      <MasterDetailLayout
        showDetails={!!selectedVehicle}
        list={
          <GalleryVehicleList
            vehicleGalleries={vehicleGalleries}
            visibleVehicleGalleries={visibleVehicleGalleries}
            selectedVehicleId={selectedVehicleId}
            onSelectVehicle={handleVehicleSelect}
            onLoadMore={() =>
              setVisibleVehicleCount((currentCount) => currentCount + 10)
            }
          />
        }
        details={
          selectedVehicle ? (
            <GalleryVehicleDetails
              vehicle={selectedVehicle}
              selectedRealizationId={selectedRealizationId}
              onSelectRealization={setSelectedRealizationId}
              onClose={handleVehicleDetailsClose}
            />
          ) : null
        }
      />

      <GalleryMobileVehicleDialog
        open={isMobileVehicleOpen}
        vehicle={selectedVehicle}
        selectedRealizationId={selectedRealizationId}
        onOpenChange={setIsMobileVehicleOpen}
        onSelectRealization={handleMobileRealizationSelect}
      />

      <GalleryRealizationPreviewDialog
        open={!!selectedRealizationId}
        realization={selectedRealization}
        vehicle={selectedVehicle}
        selectedPreviewImage={selectedPreviewImage}
        previewZoom={previewZoom}
        buckets={realizationBuckets}
        onOpenChange={(open) => {
          if (!open) {
            setSelectedRealizationId(null);
          }
        }}
        onOpenPreview={handlePreviewOpen}
        onPreviewZoomIn={handlePreviewZoomIn}
        onPreviewZoomOut={handlePreviewZoomOut}
        onResetPreviewZoom={resetPreviewZoom}
        onToggleFeatured={handleToggleFeatured}
        onDeleteImage={handleDeleteImage}
      />
    </>
  );
};
