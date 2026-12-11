-- Opcional: contenido de muestra para ver la app llena antes de cargar lo vuestro.
-- Borralo luego con:  delete from media; delete from moments; delete from songs;
--                     delete from places; delete from letters;

insert into places (nombre, ciudad, pais, lat, lng, visitado, fecha, nota) values
  ('Miraflores', 'Lima',  'Perú',     -12.1211, -77.0297, true,  '2024-07-04', 'Donde empezó todo.'),
  ('Paracas',    'Ica',   'Perú',     -13.8333, -76.2500, true,  '2024-11-16', 'El primer viaje solos.'),
  ('Cartagena',  'Cartagena', 'Colombia', 10.3932, -75.4832, false, null,     'Pendiente.');

insert into songs (titulo, artista, dedicada_por, motivo, fecha, orden) values
  ('Nuestra canción', 'Artista', 'ambos', 'La que sonaba la primera noche.', '2024-07-04', 1),
  ('Te Quiero',       'Artista', 'a',     'Te la mandé a las 2 de la mañana.', '2024-08-19', 2);

insert into moments (fecha, titulo, relato, tipo, destacado) values
  ('2024-07-04', 'El primer día', 'Quedamos para un café de una hora y nos fuimos a las once.', 'primera_vez', true),
  ('2024-11-16', 'Paracas',       'Tres días, una mochila cada uno.', 'viaje', true);

insert into letters (de, titulo, cuerpo, abrir_el) values
  ('Giovanni', 'Para los dos años', 'Si estás leyendo esto, lo conseguimos.', '2026-07-04');
