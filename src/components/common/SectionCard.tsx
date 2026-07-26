type SectionCardProps = {
  title: string;
  description?: string;
  items: string[];
};

export const SectionCard = ({
  title,
  description,
  items,
}: SectionCardProps) => {
  return (
    <article className="rounded-lg border border-ink/10 bg-paper p-4 shadow-[0_1px_2px_rgba(31,41,51,0.08)] sm:rounded-lg sm:p-6 md:p-7">
      <SectionHeader title={title} description={description} variant="card" />

      <div className="mt-6 grid gap-3">
        {items.map((item) => (
          <div
            key={item}
            className="rounded-lg border border-ink/8 bg-paper px-4 py-4 text-sm leading-6 text-stone-700 sm:leading-7"
          >
            {item}
          </div>
        ))}
      </div>
    </article>
  );
};
import { SectionHeader } from './SectionHeader';
