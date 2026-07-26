import { Wrench } from 'lucide-react';
import type { FieldErrors } from 'react-hook-form';
import type { ServiceOption } from '../../features/bookings/types';
import { Field, SectionTitle, inputClassName } from '../forms/FormElements';
import { Select } from '../primitives/Select';
import type { BookingFormValues } from './bookingForm';

type BookingServiceSectionProps = {
  showTitle?: boolean;
  serviceId: string;
  services: ServiceOption[];
  errors: FieldErrors<BookingFormValues>;
  onServiceChange: (serviceId: string) => void;
};

export const BookingServiceSection = ({
  showTitle = true,
  serviceId,
  services,
  errors,
  onServiceChange,
}: BookingServiceSectionProps) => {
  return (
    <section className="space-y-5">
      {showTitle ? <SectionTitle icon={Wrench} title="Usluga" /> : null}
      <Field label="Usluga z katalogu" error={errors.serviceId?.message}>
        <Select
          value={serviceId}
          onChange={(event) => onServiceChange(event.target.value)}
          className={inputClassName}
        >
          <option value="">Wybierz usluge...</option>
          {services.map((service) => (
            <option key={service.id} value={service.id}>
              {service.name}
            </option>
          ))}
        </Select>
      </Field>
    </section>
  );
};
