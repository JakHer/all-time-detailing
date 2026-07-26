import { Outlet } from 'react-router-dom';
import { Toaster } from 'sonner';
import { MobileSidebar, Sidebar } from './Sidebar';
import { GlobalBookingModal } from '../components/bookings/GlobalBookingModal';

export const AppShell = () => {
  return (
    <div className="min-h-screen overflow-x-hidden bg-[#eef1f4] text-stone-900">
      <div className="mx-auto flex min-h-screen w-full max-w-375 min-w-0 flex-col px-4 py-4 lg:px-6 lg:py-6">
        <MobileSidebar />

        <div className="mt-4 grid flex-1 gap-4 xl:mt-0 xl:grid-cols-[290px_minmax(0,1fr)]">
          <Sidebar />
          <main className="grid content-start min-w-0 gap-4 overflow-x-hidden pb-24 sm:pb-32 xl:pb-0">
            <Outlet />
          </main>
        </div>
      </div>

      <GlobalBookingModal />

      <Toaster
        position="top-right"
        richColors
        closeButton
        toastOptions={{
          style: {
            background: 'rgba(251, 252, 253, 0.96)',
            border: '1px solid rgba(31, 41, 51, 0.12)',
            color: '#1f2933',
          },
        }}
      />
    </div>
  );
};
