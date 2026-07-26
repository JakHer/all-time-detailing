import type { ReactNode } from 'react';

type ToolbarPanelProps = {
  children: ReactNode;
  className?: string;
};

export const ToolbarPanel = ({
  children,
  className = '',
}: ToolbarPanelProps) => {
  return (
    <section
      className={`rounded-lg border border-ink/8 bg-paper p-3 shadow-[0_1px_2px_rgba(31,41,51,0.08)] sm:rounded-lg sm:p-4 ${className}`.trim()}
    >
      {children}
    </section>
  );
};
