import { Search } from 'lucide-react';

type SearchFieldProps = {
  value: string;
  onChange: (value: string) => void;
  placeholder: string;
  className?: string;
  inputClassName?: string;
  compact?: boolean;
};

export const SearchField = ({
  value,
  onChange,
  placeholder,
  className = '',
  inputClassName = '',
  compact = false,
}: SearchFieldProps) => {
  return (
    <div
      className={`flex max-w-full flex-1 items-center gap-3 overflow-hidden rounded-md border border-ink/10 bg-paper px-4 ${
        compact
          ? 'min-h-12 py-3'
          : 'min-h-14 py-3.5 sm:h-12 sm:min-h-12 sm:py-0'
      } min-w-0 focus-within:border-accent-200/30 focus-within:bg-paper/30 ${className}`.trim()}
    >
      <Search className="h-4 w-4 shrink-0 text-stone-500" />
      <input
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        className={`min-w-0 w-full bg-transparent text-sm text-ink outline-none placeholder:text-stone-500 ${inputClassName}`.trim()}
      />
    </div>
  );
};
