import type { VehicleListItem } from '../../features/vehicles/types';
import { ActionButton } from '../primitives/ActionButton';
import { EntityListHeader } from '../entity/EntityListHeader';
import { OperationalState } from '../common/OperationalState';
import { layoutStyles, surfaceStyles } from '../design/styles';
import { VehicleListEntry } from './VehicleListEntry';

type VehicleListProps = {
  vehicles: VehicleListItem[];
  selectedVehicleId: string | null;
  onSelect: (id: string) => void;
  totalCount: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
};

export const VehicleList = ({
  vehicles,
  selectedVehicleId,
  onSelect,
  totalCount,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: VehicleListProps) => {
  return (
    <article className={surfaceStyles.entityList}>
      <EntityListHeader
        eyebrow="Lista pojazdow"
        title="Baza aut"
        count={`${vehicles.length} z ${totalCount} pozycji`}
      />

      <div className={layoutStyles.listItems}>
        {vehicles.length === 0 ? (
          <OperationalState
            variant="empty"
            compact
            title="Brak pojazdow"
            description="Dodaj pojazd albo zmien kryteria wyszukiwania."
          />
        ) : (
          <>
            {vehicles.map((vehicle) => {
              const isActive = selectedVehicleId === vehicle.id;
              const bookingCount = vehicle.bookings?.length ?? 0;

              return (
                <div key={vehicle.id}>
                  <VehicleListEntry
                    onClick={() => onSelect(vehicle.id)}
                    isActive={isActive}
                    registration={vehicle.registration}
                    make={vehicle.make}
                    model={vehicle.model}
                    ownerName={vehicle.clients.full_name}
                    bookingCount={bookingCount}
                  />
                </div>
              );
            })}

            {hasNextPage ? (
              <div className="pt-2">
                <ActionButton
                  variant="amber"
                  onClick={onLoadMore}
                  disabled={isFetchingNextPage}
                  className="w-full justify-center"
                >
                  {isFetchingNextPage
                    ? 'Doladowywanie pojazdow...'
                    : 'Doladuj kolejne pojazdy'}
                </ActionButton>
              </div>
            ) : null}
          </>
        )}
      </div>
    </article>
  );
};
