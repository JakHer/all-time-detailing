import { useDeferredValue, useEffect, useMemo } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { toast } from 'sonner';
import { CustomerDetails } from '../components/customers/CustomerDetails';
import { CustomerList } from '../components/customers/CustomerList';
import { CustomerModal } from '../components/customers/CustomerModal';
import { CustomerToolbar } from '../components/customers/CustomerToolbar';
import { PageIntro } from '../components/common/PageIntro';
import { OperationalState } from '../components/common/OperationalState';
import { ConfirmDialog } from '../components/primitives';
import { ListSkeleton } from '../components/entity/ListSkeleton';
import { MasterDetailLayout } from '../components/layout/MasterDetailLayout';
import { MobileDetailSheet } from '../components/layout/MobileDetailSheet';
import { MobilePageHeader } from '../components/common/MobilePageHeader';
import { useEntityPageState } from '../hooks/useEntityPageState';
import {
  useClients,
  useClient,
  useCreateClient,
  useCustomerMetrics,
  useDeleteClient,
  useUpdateClient,
} from '../features/clients/hooks';
import type { ClientWithRelations, NewClient } from '../features/clients/types';

export const CustomersPage = () => {
  const navigate = useNavigate();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    selectedEntityId: selectedCustomerId,
    setSelectedEntityId: setSelectedCustomerId,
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

  const clientsQuery = useClients(deferredQuery);
  const { data: metricsData } = useCustomerMetrics();
  const selectedCustomerQuery = useClient(selectedCustomerId ?? '');
  const createMutation = useCreateClient();
  const updateMutation = useUpdateClient();
  const deleteMutation = useDeleteClient();

  useEffect(() => {
    const customerIdFromQuery = searchParams.get('customer');

    if (!customerIdFromQuery) {
      return;
    }

    openEntityDetails(customerIdFromQuery);

    const nextParams = new URLSearchParams(searchParams);
    nextParams.delete('customer');
    setSearchParams(nextParams, { replace: true });
  }, [openEntityDetails, searchParams, setSearchParams]);

  const clients = clientsQuery.data?.pages.flatMap((page) => page.items) ?? [];
  const totalClients = clientsQuery.data?.pages[0]?.totalCount ?? 0;
  const returnTo = searchParams.get('returnTo');
  const selectedCustomer = selectedCustomerQuery.data ?? null;
  const isListLoading = clientsQuery.isLoading;
  const isInitialLoading =
    clientsQuery.isLoading ||
    (selectedCustomerId !== null && selectedCustomerQuery.isLoading);

  const metrics = useMemo(
    () => [
      {
        label: 'Aktywni klienci',
        value: String(metricsData?.totalClients ?? totalClients),
      },
      {
        label: 'Nowi (30 dni)',
        value: String(metricsData?.newClientsLast30Days ?? 0),
      },
      {
        label: 'Powracajacy',
        value: `${Math.round(metricsData?.returningRate ?? 0)}%`,
      },
      {
        label: 'Sr. wartosc',
        value: formatCurrency(metricsData?.averageBookingValue ?? 0),
      },
    ],
    [metricsData, totalClients],
  );

  const handleModalSubmit = async (data: NewClient) => {
    try {
      if (modalMode === 'edit' && selectedCustomerId) {
        await updateMutation.mutateAsync({ ...data, id: selectedCustomerId });
        toast.success('Dane klienta zostaly zaktualizowane');
      } else {
        const newClient = await createMutation.mutateAsync(data);
        setSelectedCustomerId(newClient.id);
        toast.success('Nowy klient zostal dodany');
      }

      closeModal();
    } catch {
      toast.error('Wystapil blad podczas zapisywania klienta');
    }
  };

  const confirmDelete = async () => {
    if (!selectedCustomerId) {
      return;
    }

    try {
      await deleteMutation.mutateAsync(selectedCustomerId);
      completeDelete();
      toast.success('Klient zostal usuniety');
    } catch {
      toast.error(
        'Nie mozna usunac klienta, poniewaz prawdopodobnie ma przypisane rezerwacje.',
      );
    }
  };

  const closeCustomerDetails = () => {
    if (returnTo) {
      navigate(returnTo);
      return;
    }

    closeEntityDetails();
  };

  const handleCustomerDetailsSheetOpenChange = (open: boolean) => {
    if (open) {
      handleDetailsSheetOpenChange(true);
      return;
    }

    closeCustomerDetails();
  };

  const shouldShowCustomerDetails = selectedCustomerId !== null;

  return (
    <div
      className="flex min-w-0 flex-col gap-4 overflow-x-hidden"
      style={{ overflowAnchor: 'none' }}
    >
      <div className="hidden sm:block">
        <PageIntro
          eyebrow="Klienci"
          title="Baza klientow"
          summary={metrics[0]}
        />
      </div>

      <MobilePageHeader
        eyebrow="Klienci"
        title="Baza klientow"
        chips={[
          `${metricsData?.totalClients ?? totalClients} osob`,
          `${Math.round(metricsData?.returningRate ?? 0)}% powracalnosc`,
        ]}
      />

      <CustomerToolbar
        query={query}
        onQueryChange={setQuery}
        onCreateClick={openCreateModal}
      />

      <MasterDetailLayout
        showDetails={shouldShowCustomerDetails}
        list={
          isListLoading ? (
            <ListSkeleton />
          ) : clientsQuery.isError ? (
            <OperationalState
              variant="error"
              title="Nie udalo sie pobrac klientow"
              description="Sprawdz polaczenie i sprobuj ponownie."
              onRetry={() => void clientsQuery.refetch()}
            />
          ) : (
            <CustomerList
              customers={clients}
              selectedCustomerId={selectedCustomerId}
              onSelect={openEntityDetails}
              totalCount={totalClients}
              hasNextPage={clientsQuery.hasNextPage ?? false}
              isFetchingNextPage={clientsQuery.isFetchingNextPage}
              onLoadMore={() => {
                void clientsQuery.fetchNextPage();
              }}
            />
          )
        }
        details={
          <CustomerDetails
            customer={selectedCustomer}
            isLoading={isInitialLoading}
            onEditClick={openEditModal}
            onDeleteClick={openDeleteDialog}
            onCloseClick={closeCustomerDetails}
          />
        }
      />

      <MobileDetailSheet
        open={
          !isDesktopDetailsLayout && isMobileDetailsOpen && !!selectedCustomerId
        }
        onOpenChange={handleCustomerDetailsSheetOpenChange}
        eyebrow="Szczegoly klienta"
        title={selectedCustomer?.full_name ?? 'Wybrany klient'}
        closeLabel="Zamknij szczegoly klienta"
      >
        <CustomerDetails
          customer={selectedCustomer}
          isLoading={isInitialLoading}
          onEditClick={openEditModal}
          onDeleteClick={openDeleteDialog}
          variant="sheet"
        />
      </MobileDetailSheet>

      <CustomerModal
        isOpen={isModalOpen}
        onClose={closeModal}
        onSubmit={handleModalSubmit}
        initialData={
          modalMode === 'edit'
            ? (selectedCustomer as ClientWithRelations | null)
            : null
        }
        title={
          modalMode === 'edit' ? 'Edytuj dane klienta' : 'Dodaj nowego klienta'
        }
      />

      {isDeleteDialogOpen ? (
        <ConfirmDialog
          onCancel={closeDeleteDialog}
          onConfirm={() => {
            void confirmDelete();
          }}
          title="Usun klienta"
          description={`Czy na pewno chcesz usunac klienta ${selectedCustomer?.full_name}? Tej operacji nie mozna cofnac.`}
          confirmLabel="Usun klienta"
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
