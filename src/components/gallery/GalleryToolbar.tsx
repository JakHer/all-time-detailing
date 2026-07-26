import { ImagePlus, Search } from 'lucide-react';
import { ActionButton } from '../primitives/ActionButton';

type GalleryToolbarProps = {
  query: string;
  onQueryChange: (value: string) => void;
  onUploadClick: () => void;
};

export const GalleryToolbar = ({
  query,
  onQueryChange,
  onUploadClick,
}: GalleryToolbarProps) => {
  return (
    <section className="rounded-lg border border-ink/10 bg-paper p-5 shadow-[0_1px_2px_rgba(31,41,51,0.08)] md:p-6">
      <div className="flex flex-col gap-6">
        <div className="flex flex-col gap-4 xl:flex-row xl:items-center xl:justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-400">
              Zasoby wizualne
            </p>
            <h3 className="mt-2 text-2xl font-semibold tracking-[-0.04em] text-ink md:text-3xl">
              Biblioteka realizacji
            </h3>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-stone-600">
              Przeglądaj zdjęcia prac, dokumentację stanu aut i materiały do
              portfolio.
            </p>
          </div>

          <ActionButton icon={ImagePlus} onClick={onUploadClick}>
            Dodaj zdjęcie
          </ActionButton>
        </div>

        <div className="grid gap-3">
          <div className="rounded-lg border border-ink/8 bg-paper p-3 md:p-4">
            <label className="block">
              <span className="text-[11px] font-semibold uppercase tracking-[0.18em] text-stone-500">
                Szukaj w galerii
              </span>
              <div className="mt-2 flex items-center gap-3 rounded-lg border border-ink/10 bg-paper px-4 py-3 focus-within:border-accent-200/30 focus-within:bg-paper/30">
                <Search className="h-4 w-4 text-stone-500" />
                <input
                  value={query}
                  onChange={(event) => onQueryChange(event.target.value)}
                  placeholder="Szukaj po marce, modelu lub kliencie..."
                  className="w-full bg-transparent text-sm text-ink outline-none placeholder:text-stone-500"
                />
              </div>
            </label>
          </div>
        </div>
      </div>
    </section>
  );
};
