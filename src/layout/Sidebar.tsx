import * as Dialog from '@radix-ui/react-dialog';
import { CalendarPlus2, ChevronRight, Menu, X } from 'lucide-react';
import { useState, type ReactNode } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { ActionButton } from '../components/primitives';
import { navigationItems } from '../config/dashboard';
import { useOpenGlobalBookingModal } from '../lib/useOpenGlobalBookingModal';

type SidebarContentProps = {
  onNavigate?: () => void;
};

const appLabel = 'All Time Detailing';

export const Sidebar = () => {
  return (
    <aside className="hidden xl:flex xl:flex-col">
      <SidebarCard />
    </aside>
  );
};

export const MobileSidebar = () => {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const openBookingModal = useOpenGlobalBookingModal();
  const currentItem = getCurrentNavigationItem(location.pathname);

  return (
    <Dialog.Root open={open} onOpenChange={setOpen}>
      <div className="xl:hidden">
        <div className="sticky top-0 z-40 flex max-w-full items-center justify-between rounded-lg border border-ink/8 bg-paper px-3 py-3 backdrop-blur-xl">
          <div className="flex min-w-0 items-center gap-3">
            <Dialog.Trigger asChild>
              <button
                type="button"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-ink/10 bg-paper text-ink transition hover:border-ink/16 hover:bg-ink/10"
                aria-label="Otworz menu"
              >
                <Menu className="h-5 w-5" />
              </button>
            </Dialog.Trigger>

            <div className="min-w-0 flex-1">
              <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-stone-500">
                Studio
              </p>
              <p className="truncate text-sm font-semibold text-ink">
                {currentItem.label}
              </p>
            </div>
          </div>
        </div>

        <div className="fixed bottom-6 right-6 z-40 sm:bottom-8 sm:right-8">
          <button
            type="button"
            onClick={openBookingModal}
            className="flex h-14 w-14 items-center justify-center rounded-md border border-ink/20 bg-accent-400 text-paper shadow-[0_20px_40px_rgba(0,0,0,0.4),inset_0_1px_0_rgba(255,255,255,0.4)] transition-transform active:scale-95 sm:h-16 sm:w-16"
            aria-label="Dodaj nowa rezerwacje"
          >
            <CalendarPlus2 className="h-6 w-6 sm:h-7 sm:w-7" />
          </button>
        </div>

        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-ink/35 backdrop-blur-sm data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:animate-in data-[state=open]:fade-in-0 xl:hidden" />
          <Dialog.Content className="fixed inset-y-0 left-0 z-60 w-[min(88vw,380px)] outline-none data-[state=closed]:animate-out data-[state=closed]:slide-out-to-left data-[state=open]:animate-in data-[state=open]:slide-in-from-left xl:hidden">
            <div className="h-full p-3">
              <SidebarCard
                className="h-full"
                onNavigate={() => setOpen(false)}
                closeButton={
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className="inline-flex h-11 w-11 items-center justify-center rounded-lg border border-ink/10 bg-paper text-ink transition hover:border-ink/16 hover:bg-ink/10"
                      aria-label="Zamknij menu"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </Dialog.Close>
                }
                headerAction={
                  <ActionButton
                    icon={CalendarPlus2}
                    className="w-full justify-center"
                    onClick={() => {
                      setOpen(false);
                      openBookingModal();
                    }}
                  >
                    Dodaj rezerwacje
                  </ActionButton>
                }
              />
            </div>
          </Dialog.Content>
        </Dialog.Portal>
      </div>
    </Dialog.Root>
  );
};

const SidebarCard = ({
  className = '',
  onNavigate,
  closeButton,
  headerAction,
}: {
  className?: string;
  onNavigate?: () => void;
  closeButton?: ReactNode;
  headerAction?: ReactNode;
}) => {
  return (
    <div
      className={`flex flex-col overflow-y-auto rounded-lg border border-ink/10 bg-paper p-4 shadow-[0_1px_2px_rgba(31,41,51,0.08)] backdrop-blur-2xl lg:p-5 ${className}`.trim()}
    >
      <div className="flex items-start justify-between gap-4">
        <div className="inline-flex items-center gap-2 rounded-full border border-ink/10 bg-paper px-3 py-1 text-[11px] font-semibold uppercase tracking-[0.24em] text-stone-400">
          Studio premium
        </div>
        {closeButton}
      </div>

      <div className="mt-5">
        <p className="text-sm text-stone-400">Panel operacyjny</p>
        <h1 className="mt-1 max-w-[18ch] text-2xl font-semibold leading-tight tracking-[-0.02em] text-ink">
          {appLabel}
        </h1>
      </div>

      {headerAction ? <div className="mt-5">{headerAction}</div> : null}

      <nav className="mt-6 grid gap-1.5">
        <SidebarContent onNavigate={onNavigate} />
      </nav>
    </div>
  );
};

const SidebarContent = ({ onNavigate }: SidebarContentProps) => {
  return (
    <>
      {navigationItems.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          onClick={onNavigate}
          className={({ isActive }) =>
            `group flex items-center justify-between gap-3 rounded-md px-3.5 py-3 text-sm transition ${
              isActive
                ? 'border border-ink/10 bg-paper text-ink shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]'
                : 'border border-transparent text-stone-600 hover:border-ink/10 hover:bg-ink/6 hover:text-ink'
            }`
          }
        >
          <span>{item.label}</span>
          <ChevronRight className="h-4 w-4 shrink-0 text-ink/35 transition group-hover:translate-x-0.5 group-hover:text-ink/70" />
        </NavLink>
      ))}
    </>
  );
};

const getCurrentNavigationItem = (pathname: string) => {
  return (
    navigationItems.find((item) =>
      item.to === '/' ? pathname === '/' : pathname.startsWith(item.to),
    ) ?? navigationItems[0]
  );
};
