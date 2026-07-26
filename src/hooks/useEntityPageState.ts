import { useCallback, useState } from 'react';
import { useResponsiveDetailsPanel } from '../components/layout/useResponsiveDetailsPanel';
import { scrollPageToTop } from '../lib/scroll';

export type EntityModalMode = 'create' | 'edit';

export const useEntityPageState = () => {
  const {
    isDesktopDetailsLayout,
    isMobileDetailsOpen,
    setIsMobileDetailsOpen,
    openDetailsForCurrentLayout,
    closeMobileDetails,
  } = useResponsiveDetailsPanel();
  const [selectedEntityId, setSelectedEntityId] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [modalMode, setModalMode] = useState<EntityModalMode>('create');
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);

  const openEntityDetails = useCallback(
    (id: string) => {
      setSelectedEntityId(id);
      openDetailsForCurrentLayout();
      scrollPageToTop();
    },
    [openDetailsForCurrentLayout],
  );

  const closeEntityDetails = useCallback(() => {
    setSelectedEntityId(null);
    closeMobileDetails();
  }, [closeMobileDetails]);

  const handleDetailsSheetOpenChange = useCallback(
    (open: boolean) => {
      if (open) {
        setIsMobileDetailsOpen(true);
        return;
      }

      closeEntityDetails();
    },
    [closeEntityDetails, setIsMobileDetailsOpen],
  );

  const openCreateModal = useCallback(() => {
    setModalMode('create');
    setIsModalOpen(true);
  }, []);

  const openEditModal = useCallback(() => {
    if (!selectedEntityId) {
      return;
    }

    closeMobileDetails();
    setModalMode('edit');
    setIsModalOpen(true);
  }, [closeMobileDetails, selectedEntityId]);

  const openDeleteDialog = useCallback(() => {
    if (!selectedEntityId) {
      return;
    }

    setIsDeleteDialogOpen(true);
  }, [selectedEntityId]);

  const closeModal = useCallback(() => {
    setIsModalOpen(false);
  }, []);

  const closeDeleteDialog = useCallback(() => {
    setIsDeleteDialogOpen(false);
  }, []);

  const completeDelete = useCallback(() => {
    setSelectedEntityId(null);
    setIsDeleteDialogOpen(false);
    closeMobileDetails();
  }, [closeMobileDetails]);

  return {
    selectedEntityId,
    setSelectedEntityId,
    query,
    setQuery,
    isModalOpen,
    modalMode,
    isDeleteDialogOpen,
    isDesktopDetailsLayout,
    isMobileDetailsOpen,
    openEntityDetails,
    closeEntityDetails,
    handleDetailsSheetOpenChange,
    openCreateModal,
    openEditModal,
    openDeleteDialog,
    closeModal,
    closeDeleteDialog,
    completeDelete,
  };
};
