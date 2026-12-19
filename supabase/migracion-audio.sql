-- ===============================================================
--  Audio de las canciones
--  Pegar entero en Supabase -> SQL Editor -> Run
--  Se puede ejecutar varias veces sin romper nada.
-- ===============================================================

alter table songs add column if not exists audio_url text;
alter table songs add column if not exists audio_clave text;
