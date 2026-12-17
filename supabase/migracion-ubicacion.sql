-- ===============================================================
--  Ubicación de las fotos
--  Pegar entero en Supabase -> SQL Editor -> Run
--  Se puede ejecutar varias veces sin romper nada.
-- ===============================================================

alter table media add column if not exists lat double precision;
alter table media add column if not exists lng double precision;

create index if not exists media_coords_idx on media (lat, lng)
  where lat is not null;
