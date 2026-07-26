type MobilePageHeaderProps = {
  eyebrow: string;
  title: string;
  chips?: string[];
};

export const MobilePageHeader = ({
  eyebrow,
  title,
  chips = [],
}: MobilePageHeaderProps) => {
  return (
    <header className="rounded-lg border border-ink/10 bg-paper p-3 shadow-[0_1px_2px_rgba(31,41,51,0.08)] sm:hidden">
      <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500">
        {eyebrow}
      </p>
      <h2 className="mt-1 text-xl font-semibold tracking-tight text-ink">
        {title}
      </h2>
      {chips.length > 0 ? (
        <div className="mt-2 flex flex-wrap gap-2">
          {chips.map((chip) => (
            <div
              key={chip}
              className="rounded-full border border-ink/8 bg-paper px-3 py-1 text-[10px] font-medium text-stone-600"
            >
              {chip}
            </div>
          ))}
        </div>
      ) : null}
    </header>
  );
};
