import { Car, User } from 'lucide-react';
import type { FieldErrors, UseFormRegister } from 'react-hook-form';
import type {
  ClientOption,
  VehicleOption,
} from '../../features/bookings/types';
import { Field, SectionTitle, inputClassName } from '../forms/FormElements';
import { Select } from '../primitives/Select';
import type { BookingFormValues } from './bookingForm';

type BookingClientVehicleSectionProps = {
  showTitle?: boolean;
  clients: ClientOption[];
  filteredVehicles: VehicleOption[];
  selectedClient: ClientOption | undefined;
  selectedVehicle: VehicleOption | undefined;
  selectedClientId: string;
  selectedVehicleId: string;
  isNewClientConfirmed: boolean;
  isNewVehicleConfirmed: boolean;
  canConfirmNewClient: boolean;
  draftClient: { name: string; phone: string };
  draftVehicle: { label: string; registration: string };
  errors: FieldErrors<BookingFormValues>;
  register: UseFormRegister<BookingFormValues>;
  onClientChange: (clientId: string) => void;
  onVehicleChange: (vehicleId: string) => void;
  onConfirmNewClient: () => void;
  onEditDraftClient: () => void;
  onEditDraftVehicle: () => void;
};

export const BookingClientVehicleSection = ({
  showTitle = true,
  clients,
  filteredVehicles,
  selectedClient,
  selectedVehicle,
  selectedClientId,
  selectedVehicleId,
  isNewClientConfirmed,
  isNewVehicleConfirmed,
  canConfirmNewClient,
  draftClient,
  draftVehicle,
  errors,
  register,
  onClientChange,
  onVehicleChange,
  onConfirmNewClient,
  onEditDraftClient,
  onEditDraftVehicle,
}: BookingClientVehicleSectionProps) => {
  const vehicleOptions = filteredVehicles;
  const canManageVehicle =
    Boolean(selectedClientId) &&
    (selectedClientId !== 'new' || isNewClientConfirmed);

  return (
    <section className={showTitle ? 'space-y-5' : 'space-y-3'}>
      {showTitle ? <SectionTitle icon={User} title="Klient i Pojazd" /> : null}

      <div className="grid gap-3">
        {!selectedClientId ||
        (selectedClientId === 'new' && !isNewClientConfirmed) ? (
          <div className="grid gap-4 animate-in fade-in duration-300">
            <Field label="Wybierz klienta z bazy">
              <Select
                value={selectedClientId}
                onChange={(event) => onClientChange(event.target.value)}
                className={inputClassName}
              >
                <option value="">Wybierz...</option>
                <option value="new">+ Dodaj nowego klienta</option>
                {clients.map((client) => (
                  <option key={client.id} value={client.id}>
                    {client.fullName} | {client.phone}
                  </option>
                ))}
              </Select>
            </Field>

            {selectedClientId === 'new' ? (
              <div className="grid gap-4 animate-in slide-in-from-top-2 duration-300 md:grid-cols-2">
                <Field label="Imie i nazwisko" error={errors.client?.message}>
                  <input
                    {...register('client')}
                    placeholder="np. Jan Kowalski"
                    className={inputClassName}
                  />
                </Field>
                <Field label="Telefon" error={errors.phone?.message}>
                  <input
                    {...register('phone')}
                    placeholder="000 000 000"
                    className={inputClassName}
                  />
                </Field>
              </div>
            ) : null}

            {selectedClientId === 'new' && canConfirmNewClient ? (
              <div className="flex justify-end border-t border-ink/8 pt-3">
                <button
                  type="button"
                  onClick={onConfirmNewClient}
                  className="rounded-md border border-accent-200 bg-accent-50 px-3 py-2 text-xs font-semibold text-accent-800 transition hover:bg-accent-100"
                >
                  Zatwierdz klienta
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <SelectedEntityCard
            icon={<User className="h-5 w-5" />}
            title={selectedClient?.fullName ?? draftClient.name}
            subtitle={selectedClient?.phone ?? draftClient.phone}
            accent="amber"
            actionLabel="Zmien"
            onAction={() =>
              selectedClientId === 'new'
                ? onEditDraftClient()
                : onClientChange('')
            }
          />
        )}

        {canManageVehicle ? (
          <>
            <div className="h-px bg-ink/8" />

            {!selectedVehicleId ||
            (selectedVehicleId === 'new' && !isNewVehicleConfirmed) ? (
              <div className="grid gap-4 animate-in fade-in duration-300">
                <Field label="Pojazd klienta">
                  <Select
                    value={selectedVehicleId}
                    onChange={(event) => onVehicleChange(event.target.value)}
                    className={inputClassName}
                  >
                    <option value="">Wybierz z listy...</option>
                    <option value="new">+ Dodaj nowy pojazd</option>
                    {vehicleOptions.map((vehicle) => (
                      <option key={vehicle.id} value={vehicle.id}>
                        {vehicle.registration} | {vehicle.label}
                      </option>
                    ))}
                  </Select>
                </Field>

                {selectedVehicleId === 'new' ? (
                  <div className="grid gap-4 animate-in slide-in-from-top-2 duration-300 md:grid-cols-2">
                    <Field
                      label="Marka i model"
                      error={errors.vehicle?.message}
                    >
                      <input
                        {...register('vehicle')}
                        placeholder="np. Audi A6"
                        className={inputClassName}
                      />
                    </Field>
                    <Field
                      label="Rejestracja"
                      error={errors.licensePlate?.message}
                    >
                      <input
                        {...register('licensePlate')}
                        placeholder="KR 12345"
                        className={inputClassName}
                      />
                    </Field>
                  </div>
                ) : null}
              </div>
            ) : (
              <SelectedEntityCard
                icon={<Car className="h-5 w-5" />}
                title={selectedVehicle?.label ?? draftVehicle.label}
                subtitle={
                  selectedVehicle?.registration ?? draftVehicle.registration
                }
                actionLabel="Zmien pojazd"
                onAction={() =>
                  selectedVehicleId === 'new'
                    ? onEditDraftVehicle()
                    : onVehicleChange('')
                }
                secondaryAction={{
                  label: 'Dodaj pojazd',
                  onAction: () => onVehicleChange('new'),
                }}
              />
            )}
          </>
        ) : null}
      </div>
    </section>
  );
};

type SelectedEntityCardProps = {
  icon: React.ReactNode;
  title?: string;
  subtitle?: string;
  actionLabel: string;
  onAction: () => void;
  secondaryAction?: {
    label: string;
    onAction: () => void;
  };
  accent?: 'amber' | 'neutral';
};

const SelectedEntityCard = ({
  icon,
  title,
  subtitle,
  actionLabel,
  onAction,
  secondaryAction,
  accent = 'neutral',
}: SelectedEntityCardProps) => {
  const isAmber = accent === 'amber';

  return (
    <div
      className={`flex items-center justify-between gap-3 rounded-lg border p-4 animate-in zoom-in-95 duration-300 ${
        isAmber
          ? 'border-accent-200/10 bg-accent-400/5'
          : 'border-ink/5 bg-paper'
      }`}
    >
      <div className="flex min-w-0 items-center gap-3">
        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full ${
            isAmber
              ? 'bg-accent-400/10 text-accent-400'
              : 'bg-paper text-stone-400'
          }`}
        >
          {icon}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-bold text-ink">{title}</p>
          <p
            className={`truncate text-xs text-stone-500 ${
              isAmber ? '' : 'font-mono uppercase'
            }`}
          >
            {subtitle}
          </p>
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-3">
        {secondaryAction ? (
          <button
            type="button"
            onClick={secondaryAction.onAction}
            className="text-[10px] font-bold uppercase tracking-widest text-accent-700/70 hover:text-accent-700"
          >
            {secondaryAction.label}
          </button>
        ) : null}
        <button
          type="button"
          onClick={onAction}
          className={`text-[10px] font-bold uppercase tracking-widest ${
            isAmber
              ? 'text-accent-700/60 hover:text-accent-700'
              : 'text-stone-500 hover:text-ink'
          }`}
        >
          {actionLabel}
        </button>
      </div>
    </div>
  );
};
