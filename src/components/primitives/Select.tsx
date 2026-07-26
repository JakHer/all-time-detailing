import { ChevronDown } from 'lucide-react';
import { forwardRef, type SelectHTMLAttributes } from 'react';

type SelectProps = SelectHTMLAttributes<HTMLSelectElement> & {
  wrapperClassName?: string;
};

const baseSelectClassName =
  'w-full appearance-none rounded-md border border-ink/10 bg-paper px-4 py-3 pr-11 text-sm text-ink outline-none transition placeholder:text-stone-500 focus:border-accent-200/30 focus:bg-paper/30 disabled:cursor-not-allowed disabled:opacity-60';

export const Select = forwardRef<HTMLSelectElement, SelectProps>(
  ({ className = '', wrapperClassName = '', children, ...props }, ref) => (
    <div className={`relative ${wrapperClassName}`.trim()}>
      <select
        ref={ref}
        className={`${baseSelectClassName} ${className}`.trim()}
        {...props}
      >
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-4 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-400" />
    </div>
  ),
);

Select.displayName = 'Select';
