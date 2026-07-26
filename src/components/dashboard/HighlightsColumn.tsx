import { ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';
import type { FeaturedService } from '../../features/dashboard/types';
import { SectionHeader } from '../common/SectionHeader';
import { Skeleton } from '../primitives/Skeleton';

type HighlightsColumnProps = {
  featuredServices?: FeaturedService[];
  isLoading: boolean;
};

export const HighlightsColumn = ({
  featuredServices,
  isLoading,
}: HighlightsColumnProps) => {
  const services = featuredServices ?? [];

  return (
    <div className="grid gap-4">
      <Link
        to="/uslugi"
        className="group block rounded-lg outline-none focus-visible:ring-4 focus-visible:ring-accent-200/30"
        aria-label="Otworz katalog uslug"
      >
        <article className="rounded-lg border border-ink/10 bg-paper p-5 shadow-[0_1px_2px_rgba(31,41,51,0.08)] transition group-hover:border-ink/20 group-hover:bg-ink/2 sm:rounded-lg sm:p-7">
          <div className="flex items-start justify-between gap-4">
            <SectionHeader
              eyebrow="Aktywne uslugi"
              title="Katalog uslug"
              description="Szybki podglad aktywnych uslug, ktore recepcja moze od razu wybrac w rezerwacji."
              descriptionClassName="hidden sm:block"
            />
            <ArrowRight className="mt-2 h-5 w-5 shrink-0 text-stone-400 transition group-hover:translate-x-0.5 group-hover:text-ink" />
          </div>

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
                <div
                  key={service.name}
                  className="rounded-lg border border-ink/8 bg-paper p-3 sm:rounded-lg sm:p-4"
                >
                  <h4 className="text-base font-semibold text-ink sm:text-lg">
                    {service.name}
                  </h4>
                  <p className="mt-1 hidden text-xs leading-relaxed text-stone-400 sm:mt-2 sm:block sm:text-sm sm:leading-7 sm:text-stone-600">
                    {service.description}
                  </p>
                </div>
              ))
            )}
          </div>
        </article>
      </Link>
    </div>
  );
};
