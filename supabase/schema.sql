create extension if not exists pgcrypto;

create type public.booking_status as enum (
  'Nowa',
  'Potwierdzona',
  'W realizacji',
  'Gotowa do odbioru',
  'Anulowana'
);

create table if not exists public.clients (
  id uuid primary key default gen_random_uuid(),
  full_name text not null,
  phone text not null,
  email text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.vehicles (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete cascade,
  make text not null,
  model text not null,
  registration text not null unique,
  production_year integer,
  color text,
  featured_image_url text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.services (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  description text,
  duration_minutes integer not null default 60,
  base_price numeric(10, 2) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.bookings (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients(id) on delete restrict,
  vehicle_id uuid not null references public.vehicles(id) on delete restrict,
  service_id uuid not null references public.services(id) on delete restrict,
  scheduled_at timestamptz not null,
  duration_minutes integer not null default 60,
  price numeric(10, 2) not null default 0,
  status public.booking_status not null default 'Nowa',
  bay text,
  notes text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.gallery_images (
  id uuid primary key default gen_random_uuid(),
  booking_id uuid references public.bookings(id) on delete set null,
  vehicle_id uuid references public.vehicles(id) on delete cascade,
  storage_path text not null,
  image_url text not null,
  type text check (type in ('Before', 'After', 'WIP', 'Finished')),
  is_featured boolean default false,
  metadata jsonb default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists bookings_scheduled_at_idx on public.bookings (scheduled_at);
create index if not exists bookings_status_idx on public.bookings (status);
create index if not exists vehicles_client_id_idx on public.vehicles (client_id);
create index if not exists gallery_images_booking_id_idx on public.gallery_images (booking_id);
create index if not exists gallery_images_vehicle_id_idx on public.gallery_images (vehicle_id);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

create or replace trigger clients_set_updated_at
before update on public.clients
for each row
execute function public.set_updated_at();

create or replace trigger vehicles_set_updated_at
before update on public.vehicles
for each row
execute function public.set_updated_at();

create or replace trigger services_set_updated_at
before update on public.services
for each row
execute function public.set_updated_at();

create or replace trigger bookings_set_updated_at
before update on public.bookings
for each row
execute function public.set_updated_at();

create or replace trigger gallery_images_set_updated_at
before update on public.gallery_images
for each row
execute function public.set_updated_at();

alter table public.clients enable row level security;
alter table public.vehicles enable row level security;
alter table public.services enable row level security;
alter table public.bookings enable row level security;
alter table public.gallery_images enable row level security;

create policy "Allow public read access to clients"
on public.clients
for select
using (true);

create policy "Allow public write access to clients"
on public.clients
for all
using (true)
with check (true);

create policy "Allow public read access to vehicles"
on public.vehicles
for select
using (true);

create policy "Allow public write access to vehicles"
on public.vehicles
for all
using (true)
with check (true);

create policy "Allow public read access to services"
on public.services
for select
using (true);

create policy "Allow public write access to services"
on public.services
for all
using (true)
with check (true);

create policy "Allow public read access to bookings"
on public.bookings
for select
using (true);

create policy "Allow public write access to bookings"
on public.bookings
for all
using (true)
with check (true);

create policy "Allow public read access to gallery"
on public.gallery_images
for select
using (true);

create policy "Allow public write access to gallery"
on public.gallery_images
for all
using (true)
with check (true);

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
  select id into v_client_id from public.clients where full_name = p_client_name and phone = p_client_phone;
  if v_client_id is null then
    insert into public.clients (full_name, phone) values (p_client_name, p_client_phone) returning id into v_client_id;
  end if;

  v_make := split_part(trim(p_vehicle_label), ' ', 1);
  v_model := coalesce(nullif(trim(substr(trim(p_vehicle_label), length(v_make) + 1)), ''), v_make);
  select id into v_vehicle_id from public.vehicles where registration = p_vehicle_registration;
  if v_vehicle_id is null then
    insert into public.vehicles (client_id, make, model, registration) values (v_client_id, v_make, v_model, p_vehicle_registration) returning id into v_vehicle_id;
  else
    update public.vehicles set client_id = v_client_id, make = v_make, model = v_model where id = v_vehicle_id;
  end if;

  select id into v_service_id from public.services where name = p_service_name;
  if v_service_id is null then
    insert into public.services (name, duration_minutes, base_price) values (p_service_name, p_duration_minutes, p_price) returning id into v_service_id;
  end if;

  if p_insert_with_id then
    insert into public.bookings (id, client_id, vehicle_id, service_id, scheduled_at, duration_minutes, price, status, bay, notes)
    values (p_booking_id, v_client_id, v_vehicle_id, v_service_id, p_scheduled_at, p_duration_minutes, p_price, p_status, p_bay, p_notes)
    returning id into v_booking_id;
  elsif p_booking_id is null then
    insert into public.bookings (client_id, vehicle_id, service_id, scheduled_at, duration_minutes, price, status, bay, notes)
    values (v_client_id, v_vehicle_id, v_service_id, p_scheduled_at, p_duration_minutes, p_price, p_status, p_bay, p_notes)
    returning id into v_booking_id;
  else
    update public.bookings
    set client_id = v_client_id, vehicle_id = v_vehicle_id, service_id = v_service_id, scheduled_at = p_scheduled_at, duration_minutes = p_duration_minutes, price = p_price, status = p_status, bay = p_bay, notes = p_notes
    where id = p_booking_id
    returning id into v_booking_id;
    if v_booking_id is null then raise exception 'Booking % does not exist', p_booking_id; end if;
  end if;

  return v_booking_id;
end;
$$;

insert into public.services (name, description, duration_minutes, base_price)
values
  ('Detailing wnętrza premium', 'Dogłębne czyszczenie i zabezpieczenie wnętrza.', 240, 1150),
  ('Korekta lakieru dwuetapowa', 'Wydobycie głębi koloru i usunięcie zarysowań.', 480, 3600),
  ('Pakiet showroom + ceramika', 'Przygotowanie show-car i zabezpieczenie powłoką ceramiczną.', 360, 2800),
  ('Mycie detailingowe + zabezpieczenie szyb', 'Bezpieczne mycie i hydrofobizacja szyb.', 150, 620)
on conflict (name) do nothing;
