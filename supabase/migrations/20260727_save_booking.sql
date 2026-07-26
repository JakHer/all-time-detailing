create or replace function public.save_booking(
  p_booking_id uuid default null,
  p_insert_with_id boolean default false,
  p_client_name text default null,
  p_client_phone text default null,
  p_vehicle_label text default null,
  p_vehicle_registration text default null,
  p_service_name text default null,
  p_scheduled_at timestamptz default null,
  p_duration_minutes integer default 60,
  p_price numeric default 0,
  p_status public.booking_status default 'Nowa',
  p_bay text default null,
  p_notes text default null
)
returns uuid
language plpgsql
as $$
declare
  v_client_id uuid;
  v_vehicle_id uuid;
  v_service_id uuid;
  v_booking_id uuid;
  v_make text;
  v_model text;
begin
  select id
  into v_client_id
  from public.clients
  where full_name = p_client_name and phone = p_client_phone;

  if v_client_id is null then
    insert into public.clients (full_name, phone)
    values (p_client_name, p_client_phone)
    returning id into v_client_id;
  end if;

  v_make := split_part(trim(p_vehicle_label), ' ', 1);
  v_model := nullif(trim(substr(trim(p_vehicle_label), length(v_make) + 1)), '');
  v_model := coalesce(v_model, v_make);

  select id
  into v_vehicle_id
  from public.vehicles
  where registration = p_vehicle_registration;

  if v_vehicle_id is null then
    insert into public.vehicles (client_id, make, model, registration)
    values (v_client_id, v_make, v_model, p_vehicle_registration)
    returning id into v_vehicle_id;
  else
    update public.vehicles
    set client_id = v_client_id, make = v_make, model = v_model
    where id = v_vehicle_id;
  end if;

  select id
  into v_service_id
  from public.services
  where name = p_service_name;

  if v_service_id is null then
    insert into public.services (name, duration_minutes, base_price)
    values (p_service_name, p_duration_minutes, p_price)
    returning id into v_service_id;
  end if;

  if p_insert_with_id then
    insert into public.bookings (
      id,
      client_id,
      vehicle_id,
      service_id,
      scheduled_at,
      duration_minutes,
      price,
      status,
      bay,
      notes
    )
    values (
      p_booking_id,
      v_client_id,
      v_vehicle_id,
      v_service_id,
      p_scheduled_at,
      p_duration_minutes,
      p_price,
      p_status,
      p_bay,
      p_notes
    )
    returning id into v_booking_id;
  elsif p_booking_id is null then
    insert into public.bookings (
      client_id,
      vehicle_id,
      service_id,
      scheduled_at,
      duration_minutes,
      price,
      status,
      bay,
      notes
    )
    values (
      v_client_id,
      v_vehicle_id,
      v_service_id,
      p_scheduled_at,
      p_duration_minutes,
      p_price,
      p_status,
      p_bay,
      p_notes
    )
    returning id into v_booking_id;
  else
    update public.bookings
    set
      client_id = v_client_id,
      vehicle_id = v_vehicle_id,
      service_id = v_service_id,
      scheduled_at = p_scheduled_at,
      duration_minutes = p_duration_minutes,
      price = p_price,
      status = p_status,
      bay = p_bay,
      notes = p_notes
    where id = p_booking_id
    returning id into v_booking_id;

    if v_booking_id is null then
      raise exception 'Booking % does not exist', p_booking_id;
    end if;
  end if;

  return v_booking_id;
end;
$$;
