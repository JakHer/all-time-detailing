import { zodResolver } from '@hookform/resolvers/zod';
import { CalendarDays, Clock, User, Wrench } from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { type FieldErrors, useForm } from 'react-hook-form';
import { type Booking } from '../../features/bookings/types';
import { formatDuration, formatPrice } from '../../features/bookings/api';
import type {
  ClientOption,
  ServiceOption,
  VehicleOption,
} from '../../features/bookings/types';
import { buttonStyles } from '../design/styles';
import { FormModal } from '../forms/FormModal';
import { BookingClientVehicleSection } from './BookingClientVehicleSection';
import { BookingFormSection } from './BookingFormSection';
import { BookingLogisticsSection } from './BookingLogisticsSection';
import { BookingServiceSection } from './BookingServiceSection';
import {
  bookingSchema,
  createEmptyFormValues,
  mapBookingToValues,
  parseAmountValue,
  parseDurationMinutes,
  type BookingFormValues,
} from './bookingForm';

type BookingModalProps = {
  mode: 'create' | 'edit';
  booking?: Booking;
  clients: ClientOption[];
  vehicles: VehicleOption[];
  services: ServiceOption[];
  onClose: () => void;
  onSave: (booking: Booking | Omit<Booking, 'id'>) => void;
};

export const BookingModal = ({
  mode,
  booking,
  clients,
  vehicles,
  services,
  onClose,
  onSave,
}: BookingModalProps) => {
  const [selectedClientId, setSelectedClientId] = useState('');
  const [selectedVehicleId, setSelectedVehicleId] = useState('');
  const [openSection, setOpenSection] = useState<
    'client' | 'service' | 'logistics'
  >(mode === 'edit' ? 'logistics' : 'client');
  const lastAutoSelectedClientId = useRef('');

  const serviceOptions = useMemo(() => {
    if (
      !booking ||
      services.some((service) => service.name === booking.service)
    ) {
      return services;
    }

    return [
      ...services,
      {
        id: `legacy-${booking.service}`,
        name: booking.service,
        durationMinutes: parseDurationMinutes(booking.duration),
        basePrice: parseAmountValue(booking.amount),
      },
    ];
  }, [booking, services]);

  const {
    control,
    register,
    handleSubmit,
    setValue,
    reset,
    watch,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(bookingSchema),
    defaultValues: booking
      ? mapBookingToValues(booking, serviceOptions)
      : createEmptyFormValues(),
  });

  const values = watch();
  const filteredVehicles = useMemo(
    () =>
      selectedClientId
        ? vehicles.filter((vehicle) => vehicle.clientId === selectedClientId)
        : [],
    [selectedClientId, vehicles],
  );
  const selectedClient = useMemo(
    () => clients.find((client) => client.id === selectedClientId),
    [clients, selectedClientId],
  );
  const selectedVehicle = useMemo(
    () => vehicles.find((vehicle) => vehicle.id === selectedVehicleId),
    [vehicles, selectedVehicleId],
  );
  const isClientVehicleComplete = Boolean(
    values.client.trim() &&
    values.phone.trim() &&
    values.vehicle.trim() &&
    values.licensePlate.trim(),
  );
  const isServiceComplete = Boolean(values.serviceId);

  useEffect(() => {
    const nextValues = booking
      ? mapBookingToValues(booking, serviceOptions)
      : createEmptyFormValues();
    reset(nextValues);

    const matchedVehicle = vehicles.find(
      (vehicle) =>
        vehicle.registration === booking?.licensePlate ||
        vehicle.label === booking?.vehicle,
    );
    const matchedClient =
      clients.find((client) => client.id === matchedVehicle?.clientId) ??
      clients.find(
        (client) =>
          client.fullName === booking?.client &&
          client.phone === booking?.phone,
      );

    setSelectedClientId(matchedClient?.id ?? '');
    setSelectedVehicleId(matchedVehicle?.id ?? '');
  }, [booking, clients, reset, serviceOptions, vehicles]);

  useEffect(() => {
    if (!selectedClientId) {
      lastAutoSelectedClientId.current = '';
      setSelectedVehicleId('');
      return;
    }

    if (selectedClientId !== lastAutoSelectedClientId.current) {
      if (filteredVehicles.length === 1) {
        const [vehicle] = filteredVehicles;
        setSelectedVehicleId(vehicle.id);
        setValue('vehicle', vehicle.label, { shouldDirty: true });
        setValue('licensePlate', vehicle.registration, { shouldDirty: true });
      }
      lastAutoSelectedClientId.current = selectedClientId;
    }
  }, [filteredVehicles, selectedClientId, setValue]);

  useEffect(() => {
    if (openSection === 'client' && isClientVehicleComplete) {
      setOpenSection('service');
    }
  }, [isClientVehicleComplete, openSection]);

  useEffect(() => {
    if (openSection === 'service' && isServiceComplete) {
      setOpenSection('logistics');
    }
  }, [isServiceComplete, openSection]);

  const handleClientChange = (clientId: string) => {
    setSelectedClientId(clientId);
    setSelectedVehicleId('');
    if (!clientId) {
      setValue('client', '', { shouldDirty: true });
      setValue('phone', '', { shouldDirty: true });
      return;
    }

    const client = clients.find((item) => item.id === clientId);
    if (client) {
      setValue('client', client.fullName, { shouldDirty: true });
      setValue('phone', client.phone, { shouldDirty: true });
    }
  };

  const handleVehicleChange = (vehicleId: string) => {
    setSelectedVehicleId(vehicleId);
    if (!vehicleId || vehicleId === 'new') {
      setValue('vehicle', '', { shouldDirty: true });
      setValue('licensePlate', '', { shouldDirty: true });
      return;
    }

    const vehicle = vehicles.find((item) => item.id === vehicleId);
    if (vehicle) {
      setValue('vehicle', vehicle.label, { shouldDirty: true });
      setValue('licensePlate', vehicle.registration, { shouldDirty: true });
    }
  };

  const handleServiceChange = (serviceId: string) => {
    const service = serviceOptions.find((item) => item.id === serviceId);
    setValue('serviceId', serviceId, {
      shouldValidate: true,
      shouldDirty: true,
    });
    if (service) {
      setValue('duration', formatDuration(service.durationMinutes), {
        shouldDirty: true,
      });
      setValue('amount', formatPrice(service.basePrice), { shouldDirty: true });
    }
  };

  const handleFormSubmit = (data: BookingFormValues) => {
    const service = serviceOptions.find((item) => item.id === data.serviceId);
    if (!service) return;

    const [date, timePart = '09:00'] = data.scheduledAt.split('T');
    const payload = {
      ...data,
      date,
      time: timePart.slice(0, 5),
      service: service.name,
    } satisfies Omit<Booking, 'id'>;

    onSave(mode === 'edit' && booking ? { ...booking, ...payload } : payload);
  };

  const handleInvalidSubmit = (errors: FieldErrors<BookingFormValues>) => {
    if (
      errors.client ||
      errors.phone ||
      errors.vehicle ||
      errors.licensePlate
    ) {
      setOpenSection('client');
      return;
    }

    if (errors.serviceId) {
      setOpenSection('service');
      return;
    }

    setOpenSection('logistics');
  };

  return (
    <FormModal
      open
      onClose={onClose}
      onSubmit={handleSubmit(handleFormSubmit, handleInvalidSubmit)}
      icon={CalendarDays}
      title={mode === 'create' ? 'Nowa rezerwacja' : 'Edycja wizyty'}
      eyebrow={
        mode === 'create' ? 'Dodawanie do kalendarza' : 'Aktualizacja danych'
      }
      size="xl"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            className={buttonStyles.modalSecondary}
          >
            Anuluj
          </button>
          <button type="submit" className={buttonStyles.modalPrimary}>
            {mode === 'create' ? 'Zatwierdz rezerwacje' : 'Zapisz zmiany'}
          </button>
        </>
      }
    >
      <div className="space-y-3">
        <BookingFormSection
          step={1}
          title="Klient i pojazd"
          icon={User}
          isOpen={openSection === 'client'}
          isComplete={isClientVehicleComplete}
          onToggle={() => setOpenSection('client')}
        >
          <BookingClientVehicleSection
            showTitle={false}
            clients={clients}
            filteredVehicles={filteredVehicles}
            selectedClient={selectedClient}
            selectedVehicle={selectedVehicle}
            selectedClientId={selectedClientId}
            selectedVehicleId={selectedVehicleId}
            errors={errors}
            register={register}
            onClientChange={handleClientChange}
            onVehicleChange={handleVehicleChange}
          />
        </BookingFormSection>

        <BookingFormSection
          step={2}
          title="Usluga"
          icon={Wrench}
          isOpen={openSection === 'service'}
          isComplete={isServiceComplete}
          onToggle={() => setOpenSection('service')}
        >
          <BookingServiceSection
            showTitle={false}
            serviceId={values.serviceId}
            services={serviceOptions}
            errors={errors}
            onServiceChange={handleServiceChange}
          />
        </BookingFormSection>

        <BookingFormSection
          step={3}
          title="Termin i stanowisko"
          icon={Clock}
          isOpen={openSection === 'logistics'}
          isComplete={Boolean(
            values.scheduledAt && values.bay && values.amount,
          )}
          onToggle={() => setOpenSection('logistics')}
        >
          <BookingLogisticsSection
            showTitles={false}
            control={control}
            errors={errors}
            register={register}
          />
        </BookingFormSection>
      </div>
    </FormModal>
  );
};
