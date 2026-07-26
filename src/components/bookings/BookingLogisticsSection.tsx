import { Clock, CreditCard, Info, Layout, type LucideIcon } from 'lucide-react';
import {
  Controller,
  type Control,
  type FieldErrors,
  type UseFormRegister,
} from 'react-hook-form';
import { bookingStatuses } from '../../features/bookings/types';
import { Field, SectionTitle, inputClassName } from '../forms/FormElements';
import { Select } from '../primitives/Select';
import { BookingScheduleField } from './BookingScheduleField';
import type { BookingFormValues } from './bookingForm';

type BookingLogisticsSectionProps = {
  showTitles?: boolean;
  control: Control<BookingFormValues>;
  errors: FieldErrors<BookingFormValues>;
  register: UseFormRegister<BookingFormValues>;
};

export const BookingLogisticsSection = ({
  showTitles = true,
  control,
  errors,
  register,
}: BookingLogisticsSectionProps) => {
  return (
    <>
      <section className="space-y-5">
        {showTitles ? (
          <SectionTitle icon={Clock} title="Termin i Logistyka" />
        ) : null}
        <div className="grid gap-4">
          <Field label="Data i godzina" error={errors.scheduledAt?.message}>
            <Controller
              control={control}
              name="scheduledAt"
              render={({ field }) => (
                <BookingScheduleField
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </Field>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Czas trwania" error={errors.duration?.message}>
              <Controller
                control={control}
                name="duration"
                render={({ field }) => (
                  <UnitInput
                    icon={Clock}
                    unit="h"
                    decimalPlaces={1}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </Field>
            <Field label="Kwota" error={errors.amount?.message}>
              <Controller
                control={control}
                name="amount"
                render={({ field }) => (
                  <UnitInput
                    icon={CreditCard}
                    unit="zl"
                    decimalPlaces={2}
                    value={field.value}
                    onChange={field.onChange}
                  />
                )}
              />
            </Field>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Stanowisko" error={errors.bay?.message}>
              <IconInput
                icon={
                  <Layout className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
                }
                inputProps={register('bay')}
              />
            </Field>
            <Field label="Status" error={errors.status?.message}>
              <Select {...register('status')} className={inputClassName}>
                {bookingStatuses.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </Select>
            </Field>
          </div>
        </div>
      </section>

      <section className="space-y-5">
        {showTitles ? (
          <SectionTitle icon={Info} title="Dodatkowe informacje" />
        ) : (
          <p className="text-sm font-semibold text-ink">
            Notatki do rezerwacji
          </p>
        )}
        <Field label="Notatki do rezerwacji">
          <textarea
            {...register('notes')}
            rows={4}
            placeholder="Wpisz ustalenia..."
            className={`${inputClassName} resize-none`}
          />
        </Field>
      </section>
    </>
  );
};

type IconInputProps = {
  icon: React.ReactNode;
  inputProps: React.InputHTMLAttributes<HTMLInputElement>;
  placeholder?: string;
};

const IconInput = ({ icon, inputProps, placeholder }: IconInputProps) => {
  return (
    <div className="relative">
      <input
        {...inputProps}
        placeholder={placeholder}
        className={`${inputClassName} pl-10`}
      />
      {icon}
    </div>
  );
};

type UnitInputProps = {
  icon: LucideIcon;
  unit: string;
  decimalPlaces: number;
  value: string;
  onChange: (value: string) => void;
};

const UnitInput = ({
  icon: Icon,
  unit,
  decimalPlaces,
  value,
  onChange,
}: UnitInputProps) => {
  return (
    <div className="relative">
      <Icon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-stone-500" />
      <input
        value={getUnitInputValue(value)}
        onChange={(event) =>
          onChange(normalizeUnitInput(event.target.value, decimalPlaces))
        }
        inputMode="decimal"
        placeholder={unit === 'h' ? '2' : '500'}
        className={`${inputClassName} pl-10 pr-12`}
      />
      <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-medium text-stone-600">
        {unit}
      </span>
    </div>
  );
};

const getUnitInputValue = (value: string) =>
  value.replace(/[^\d,.]/g, '').replace(',', '.');

const normalizeUnitInput = (value: string, decimalPlaces: number) => {
  const normalized = value.replace(',', '.').replace(/[^\d.]/g, '');
  const [whole = '', ...decimalParts] = normalized.split('.');

  return decimalParts.length > 0
    ? `${whole}.${decimalParts.join('').slice(0, decimalPlaces)}`
    : whole;
};
