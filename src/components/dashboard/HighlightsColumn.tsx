import { useNavigate } from 'react-router-dom';
import type { FeaturedService } from '../../features/dashboard/types';
import { SectionHeader } from '../common/SectionHeader';
import { NavigationRow } from '../details';
import { Skeleton } from '../primitives/Skeleton';

type HighlightsColumnProps = {
  featuredServices?: FeaturedService[];
  isLoading: boolean;
};

export const HighlightsColumn = ({
  featuredServices,
  isLoading,
}: HighlightsColumnProps) => {
  const navigate = useNavigate();
  const services = featuredServices ?? [];

  return (
    <div className="grid gap-4">
      <article className="rounded-lg border border-ink/10 bg-paper p-5 shadow-[0_1px_2px_rgba(31,41,51,0.08)] sm:rounded-lg sm:p-7">
        <SectionHeader
          eyebrow="Aktywne uslugi"
          title="Katalog uslug"
          description="Szybki podglad aktywnych uslug, ktore recepcja moze od razu wybrac w rezerwacji."
          descriptionClassName="hidden sm:block"
        />

        <div className="mt-4 grid gap-2 sm:mt-6 sm:gap-3">
          {isLoading ? (
            Array.from({ length: 3 }).map((_, i) => (
              <Skeleton
                key={i}
                className="h-20 rounded-lg sm:h-26 sm:rounded-lg"
              />
            ))
          ) : services.length === 0 ? (
            <div className="rounded-lg border border-dashed border-ink/10 bg-paper px-4 py-6 text-sm leading-7 text-stone-400 sm:rounded-lg sm:py-8">
              Brak aktywnych uslug w katalogu.
            </div>
          ) : (
            services.map((service) => (
              <NavigationRow
                key={service.id}
                onClick={() => navigate(`/uslugi?service=${service.id}`)}
                title={service.name}
                description={service.description || undefined}
                ariaLabel={`Przejdz do uslugi ${service.name}`}
              />
            ))
          )}
        </div>
      </article>
    </div>
  );
};
