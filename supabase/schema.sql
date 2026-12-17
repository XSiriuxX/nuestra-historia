-- ===============================================================
--  Nuestra historia — esquema completo
--  Pegar entero en Supabase -> SQL Editor -> Run
-- ===============================================================

create extension if not exists "pgcrypto";

-- ---------- Tablas ----------

create table if not exists settings (
  id            int primary key default 1,
  nombre_a      text not null,
  nombre_b      text not null,
  fecha_inicio  date not null,
  foto_portada  text,
  constraint una_sola_fila check (id = 1)
);

create table if not exists places (
  id        uuid primary key default gen_random_uuid(),
  nombre    text not null,
  ciudad    text,
  pais      text,
  lat       double precision not null,
  lng       double precision not null,
  visitado  boolean not null default true,
  fecha     date,
  nota      text,
  creado_en timestamptz not null default now()
);

create table if not exists songs (
  id            uuid primary key default gen_random_uuid(),
  titulo        text not null,
  artista       text not null,
  spotify_id    text,
  portada_url   text,
  dedicada_por  text not null default 'ambos' check (dedicada_por in ('a','b','ambos')),
  motivo        text,
  fecha         date,
  orden         int not null default 0,
  creado_en     timestamptz not null default now()
);

create table if not exists moments (
  id        uuid primary key default gen_random_uuid(),
  fecha     date not null,
  titulo    text not null,
  relato    text,
  tipo      text not null default 'momento'
            check (tipo in ('momento','viaje','cita','primera_vez','concierto','aniversario','familia')),
  place_id  uuid references places(id) on delete set null,
  song_id   uuid references songs(id)  on delete set null,
  destacado boolean not null default false,
  creado_en timestamptz not null default now()
);

create table if not exists media (
  id        uuid primary key default gen_random_uuid(),
  url       text not null,
  thumb_url text,
  clave     text,                                   -- ruta dentro del cubo R2
  tipo      text not null default 'foto' check (tipo in ('foto','video')),
  ancho     int,
  alto      int,
  fecha     date,
  pie       text,
  moment_id uuid references moments(id) on delete set null,
  place_id  uuid references places(id)  on delete set null,
  lat       double precision,                       -- del EXIF de la foto
  lng       double precision,
  creado_en timestamptz not null default now()
);

create table if not exists letters (
  id         uuid primary key default gen_random_uuid(),
  de         text not null,
  titulo     text not null,
  cuerpo     text not null,
  abrir_el   date not null,
  abierta_en timestamptz,
  creado_en  timestamptz not null default now()
);

-- ---------- Indices ----------

create index if not exists media_fecha_idx     on media (fecha desc);
create index if not exists media_moment_idx    on media (moment_id);
create index if not exists media_place_idx     on media (place_id);
create index if not exists media_coords_idx    on media (lat, lng) where lat is not null;
create index if not exists moments_fecha_idx   on moments (fecha desc);
create index if not exists letters_abrir_idx   on letters (abrir_el);

-- ---------- Seguridad ----------
-- Cualquiera con el enlace puede LEER. Solo quien inicie sesion puede ESCRIBIR.

alter table settings enable row level security;
alter table places   enable row level security;
alter table songs    enable row level security;
alter table moments  enable row level security;
alter table media    enable row level security;
alter table letters  enable row level security;

do $$
declare t text;
begin
  foreach t in array array['settings','places','songs','moments','media','letters'] loop
    execute format('drop policy if exists "lectura publica" on %I', t);
    execute format('drop policy if exists "escritura autenticada" on %I', t);
    execute format('create policy "lectura publica" on %I for select using (true)', t);
    execute format(
      'create policy "escritura autenticada" on %I for all to authenticated using (true) with check (true)', t);
  end loop;
end $$;

-- ---------- Datos iniciales ----------

insert into settings (id, nombre_a, nombre_b, fecha_inicio)
values (1, 'Giovanni', 'Sofía', '2024-07-04')
on conflict (id) do update
  set nombre_a = excluded.nombre_a,
      nombre_b = excluded.nombre_b,
      fecha_inicio = excluded.fecha_inicio;
