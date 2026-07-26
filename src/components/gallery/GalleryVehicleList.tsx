import { ActionButton } from '../primitives/ActionButton';
import { layoutStyles, surfaceStyles } from '../design/styles';
import { SelectableListItem } from '../entity/SelectableListItem';
import { EntityListHeader } from '../entity/EntityListHeader';
import type { VehicleGallery } from './galleryTypes';

type GalleryVehicleListProps = {
  vehicleGalleries: VehicleGallery[];
  visibleVehicleGalleries: VehicleGallery[];
  selectedVehicleId: string | null;
  onSelectVehicle: (vehicleId: string) => void;
  onLoadMore: () => void;
};

export const GalleryVehicleList = ({
  vehicleGalleries,
  visibleVehicleGalleries,
  selectedVehicleId,
  onSelectVehicle,
  onLoadMore,
}: GalleryVehicleListProps) => {
  return (
    <article className={surfaceStyles.entityList}>
      <EntityListHeader
        eyebrow="Lista pojazdow"
        title="Pojazdy w bibliotece"
        count={`${visibleVehicleGalleries.length} z ${vehicleGalleries.length} pozycji`}
      />

      <div className={layoutStyles.listItems}>
        {vehicleGalleries.length === 0 ? (
          <div className={surfaceStyles.emptyState}>
            Nie znaleziono pojazdow w bibliotece dla tego wyszukiwania.
          </div>
        ) : (
          visibleVehicleGalleries.map((vehicle) => {
            const isActive = selectedVehicleId === vehicle.id;

            return (
              <SelectableListItem
                key={vehicle.id}
                onClick={() => onSelectVehicle(vehicle.id)}
                isActive={isActive}
                mobileLeading={
                  <div className="truncate text-sm font-semibold tracking-[-0.03em] text-ink">
                    {vehicle.registration}
                  </div>
                }
                mobileBody={
                  <p className="truncate text-sm font-medium text-ink">
                    {vehicle.make} {vehicle.model}{' '}
                    <span className="text-stone-500">|</span>{' '}
                    <span className="text-stone-400">{vehicle.clientName}</span>
                  </p>
                }
                mobileTrailing={
                  <div
                    className={`h-2.5 w-2.5 shrink-0 rounded-full ${
                      isActive ? 'bg-accent-300' : 'bg-stone-500'
                    }`}
                    aria-hidden="true"
                  />
                }
                desktopLeading={
                  <div className="truncate text-base font-semibold tracking-[-0.03em] text-ink">
                    {vehicle.registration}
                  </div>
                }
                desktopBody={
                  <>
                    <p className="truncate text-sm font-semibold text-ink">
                      {vehicle.make} {vehicle.model}
                    </p>
                    <p className="mt-0.5 truncate text-xs text-stone-400">
                      {vehicle.clientName}
                    </p>
                  </>
                }
                desktopTrailing={
                  <p className="truncate text-xs text-stone-600">
                    {vehicle.totalPhotos} zdjec
                    <span className="px-1 text-stone-500">|</span>
                    {vehicle.realizations.length} realizacji
                  </p>
                }
              />
            );
          })
        )}

        {visibleVehicleGalleries.length < vehicleGalleries.length ? (
          <div className="pt-2">
            <ActionButton
              variant="amber"
              onClick={onLoadMore}
              className="w-full justify-center"
            >
              Doladuj kolejne pojazdy
            </ActionButton>
          </div>
        ) : null}
      </div>
    </article>
  );
};
