import { useDeferredValue, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { PageIntro } from '../components/common/PageIntro';
import { OperationalState } from '../components/common/OperationalState';
import { ServiceDetails } from '../components/services/ServiceDetails';
import { ServiceList } from '../components/services/ServiceList';
import { ServiceModal } from '../components/services/ServiceModal';
import { ServiceToolbar } from '../components/services/ServiceToolbar';
import { ConfirmDialog } from '../components/primitives';
import { ListSkeleton } from '../components/entity/ListSkeleton';
import { MasterDetailLayout } from '../components/layout/MasterDetailLayout';
import { MobileDetailSheet } from '../components/layout/MobileDetailSheet';
import { MobilePageHeader } from '../components/common/MobilePageHeader';
import { useEntityPageState } from '../hooks/useEntityPageState';
import {
  useCreateService,
  useDeleteService,
  useService,
  useServiceMetrics,
  useServices,
  useUpdateService,
} from '../features/services/hooks';
import type { NewService } from '../features/services/types';

export const ServicesPage = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    selectedEntityId: selectedServiceId,
    setSelectedEntityId: setSelectedServiceId,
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
  } = useEntityPageState();

  const deferredQuery = useDeferredValue(query);

  useEffect(() => {
    const serviceIdFromQuery = searchParams.get('service');

    if (!serviceIdFromQuery) {
      return;
    }

    openEntityDetails(serviceIdFromQuery);

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('service');
    setSearchParams(nextParams, { replace: true });
  }, [openEntityDetails, searchParams, setSearchParams]);

  const servicesQuery = useServices(deferredQuery);
  const { data: metricsData } = useServiceMetrics();
  const selectedServiceQuery = useService(selectedServiceId ?? '');
  const createMutation = useCreateService();
  const updateMutation = useUpdateService();
  const deleteMutation = useDeleteService();

  const services =
    servicesQuery.data?.pages.flatMap((page) => page.items) ?? [];
  const totalServices = servicesQuery.data?.pages[0]?.totalCount ?? 0;
  const selectedService = selectedServiceQuery.data ?? null;
  const isListLoading = servicesQuery.isLoading;
  const isDetailsLoading =
    servicesQuery.isLoading ||
    (selectedServiceId !== null && selectedServiceQuery.isLoading);

  const metrics = useMemo(
    () => [
      {
        label: 'Wszystkie uslugi',
        value: String(metricsData?.totalServices ?? totalServices),
      },
      {
        label: 'Aktywne',
        value: String(metricsData?.activeServices ?? 0),
      },
      {
        label: 'Sr. cena',
        value: formatCurrency(metricsData?.averagePrice ?? 0),
      },
    ],
    [metricsData, totalServices],
  );

  const handleModalSubmit = async (data: NewService) => {
    try {
      if (modalMode === 'edit' && selectedServiceId) {
        await updateMutation.mutateAsync({ ...data, id: selectedServiceId });
        toast.success('Usluga zostala zaktualizowana');
      } else {
        const newService = await createMutation.mutateAsync(data);
        setSelectedServiceId(newService.id);
        toast.success('Nowa usluga zostala dodana');
      }

      closeModal();
    } catch {
      toast.error('Wystapil blad podczas zapisywania uslugi');
    }
  };

  const confirmDelete = async () => {
    if (!selectedServiceId) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(selectedServiceId);
      completeDelete();
      toast.success('Usluga zostala usunieta');
    } catch {
      toast.error(
        'Nie mozna usunac uslugi, poniewaz prawdopodobnie jest powiazana z rezerwacjami.',
      );
    }
  };

  const shouldShowServiceDetails = selectedServiceId !== null;

  return (
    <div className="flex min-w-0 flex-col gap-4 overflow-x-hidden">
      <div className="hidden sm:block">
        <PageIntro
          eyebrow="Uslugi"
          title="Katalog uslug"
          summary={metrics[1]}
        />
      </div>

      <MobilePageHeader
        eyebrow="Uslugi"
        title="Katalog uslug"
        chips={[
          `${metricsData?.totalServices ?? totalServices} uslug`,
          `${metricsData?.activeServices ?? 0} aktywne`,
        ]}
      />

      <ServiceToolbar
        query={query}
        onQueryChange={setQuery}
        onCreateClick={openCreateModal}
      />

      <MasterDetailLayout
        showDetails={shouldShowServiceDetails}
        list={
          isListLoading ? (
            <ListSkeleton />
          ) : servicesQuery.isError ? (
            <OperationalState
              variant="error"
              title="Nie udalo sie pobrac uslug"
              description="Sprawdz polaczenie i sprobuj ponownie."
              onRetry={() => void servicesQuery.refetch()}
            />
          ) : (
            <ServiceList
              services={services}
              selectedServiceId={selectedServiceId}
              onSelect={openEntityDetails}
              totalCount={totalServices}
              hasNextPage={servicesQuery.hasNextPage ?? false}
              isFetchingNextPage={servicesQuery.isFetchingNextPage}
              onLoadMore={() => {
                void servicesQuery.fetchNextPage();
              }}
            />
          )
        }
        details={
          <ServiceDetails
            service={selectedService}
            isLoading={isDetailsLoading}
            onEditClick={openEditModal}
            onDeleteClick={openDeleteDialog}
            onCloseClick={closeEntityDetails}
          />
        }
      />

      <MobileDetailSheet
        open={
          !isDesktopDetailsLayout && isMobileDetailsOpen && !!selectedServiceId
        }
        onOpenChange={handleDetailsSheetOpenChange}
        eyebrow="Szczegoly uslugi"
        title={selectedService?.name ?? 'Wybrana usluga'}
        closeLabel="Zamknij szczegoly uslugi"
      >
        <ServiceDetails
          service={selectedService}
          isLoading={isDetailsLoading}
          onEditClick={openEditModal}
          onDeleteClick={openDeleteDialog}
          variant="sheet"
        />
      </MobileDetailSheet>

      <ServiceModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSubmit={handleModalSubmit}
        initialData={modalMode === 'edit' ? selectedService : null}
        title={modalMode === 'edit' ? 'Edytuj usluge' : 'Dodaj nowa usluge'}
      />

      {isDeleteDialogOpen ? (
        <ConfirmDialog
          onCancel={closeDeleteDialog}
          onConfirm={() => {
            void confirmDelete();
          }}
          title="Usun usluge"
          description={`Czy na pewno chcesz usunac usluge ${selectedService?.name}? Tej operacji nie mozna cofnac.`}
          confirmLabel="Usun usluge"
          tone="danger"
        />
      ) : null}
    </div>
  );
};

const formatCurrency = (value: number) => {
  return `${new Intl.NumberFormat('pl-PL', {
    minimumFractionDigits: 0,
    maximumFractionDigits: 0,
  }).format(value)} zl`;
};
