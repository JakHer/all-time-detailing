import type { ClientListItem } from '../../features/clients/types';
import { SelectableListItem } from '../entity/SelectableListItem';
import { EntityListHeader } from '../entity/EntityListHeader';
import { OperationalState } from '../common/OperationalState';
import { ActionButton } from '../primitives/ActionButton';
import { layoutStyles, surfaceStyles } from '../design/styles';

type CustomerListProps = {
  customers: ClientListItem[];
  selectedCustomerId: string | null;
  onSelect: (id: string) => void;
  totalCount: number;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  onLoadMore: () => void;
};

export const CustomerList = ({
  customers,
  selectedCustomerId,
  onSelect,
  totalCount,
  hasNextPage,
  isFetchingNextPage,
  onLoadMore,
}: CustomerListProps) => {
  return (
    <article className={surfaceStyles.entityList}>
      <EntityListHeader
        eyebrow="Lista klientow"
        title="Baza kontaktow"
        count={`${customers.length} z ${totalCount} pozycji`}
      />

      <div className={layoutStyles.listItems}>
        {customers.length === 0 ? (
          <OperationalState
            variant="empty"
            compact
            title="Brak klientow"
            description="Dodaj pierwszego klienta albo zmien kryteria wyszukiwania."
          />
        ) : (
          <>
            {customers.map((customer) => {
              const isActive = selectedCustomerId === customer.id;
              const bookingCount = customer.bookings?.length ?? 0;

              return (
                <div key={customer.id}>
                  <SelectableListItem
                    onClick={() => onSelect(customer.id)}
                    isActive={isActive}
                    mobileLeading={
                      <div className="truncate text-sm font-semibold tracking-[-0.03em] text-ink">
                        {bookingCount} wiz.
                      </div>
                    }
                    mobileBody={
                      <p className="truncate text-sm font-medium text-ink">
                        {customer.full_name}{' '}
                        <span className="text-stone-500">|</span>{' '}
                        <span className="text-stone-400">{customer.phone}</span>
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
                      <div className="text-base font-semibold tracking-[-0.03em] text-ink">
                        {bookingCount} wiz.
                      </div>
                    }
                    desktopBody={
                      <>
                        <p className="truncate text-sm font-semibold text-ink">
                          {customer.full_name}
                        </p>
                        <p className="mt-0.5 truncate text-xs text-stone-400">
                          {customer.phone}
                          <span className="px-1 text-stone-500">|</span>
                          {customer.email || 'Brak e-maila'}
                        </p>
                      </>
                    }
                    desktopTrailing={
                      <p className="truncate text-xs text-stone-600">
                        {customer.vehicles?.length ?? 0} pojazdow
                      </p>
                    }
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
                    ? 'Doladowywanie klientow...'
                    : 'Doladuj kolejnych klientow'}
                </ActionButton>
              </div>
            ) : null}
          </>
        )}
      </div>
    </article>
  );
};
