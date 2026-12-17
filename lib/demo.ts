import type { Cancion, Carta, Lugar, Medio, Momento } from "./types";

/**
 * Contenido de ejemplo. Se usa SOLO mientras no haya credenciales de
 * Supabase, para que la app se pueda ver y enseñar desde el minuto uno.
 * En cuanto configures .env.local, todo esto desaparece solo.
 */

const foto = (n: number, extra: Partial<Medio> = {}): Medio => ({
  id: `demo-m${n}`,
  url: `/demo/foto-${n}.jpg`,
  thumb_url: null,
  tipo: "foto",
  ancho: 1200,
  alto: n % 3 === 0 ? 1200 : 1600,
  fecha: null,
  pie: null,
  moment_id: null,
  place_id: null,
  lat: null,
  lng: null,
  creado_en: new Date().toISOString(),
  ...extra,
});

export const LUGARES_DEMO: Lugar[] = [
  { id: "l1", nombre: "Miraflores", ciudad: "Lima", pais: "Perú", lat: -12.1211, lng: -77.0297, visitado: true, fecha: "2024-07-04", nota: "Donde empezó todo." },
  { id: "l2", nombre: "Paracas", ciudad: "Ica", pais: "Perú", lat: -13.8333, lng: -76.25, visitado: true, fecha: "2024-11-16", nota: "El primer viaje solos." },
  { id: "l3", nombre: "Cusco", ciudad: "Cusco", pais: "Perú", lat: -13.5319, lng: -71.9675, visitado: true, fecha: "2025-04-12", nota: "Frío, sopa y risas." },
  { id: "l4", nombre: "Máncora", ciudad: "Piura", pais: "Perú", lat: -4.1036, lng: -81.0497, visitado: true, fecha: "2025-08-02", nota: null },
  { id: "l5", nombre: "Cartagena", ciudad: "Cartagena", pais: "Colombia", lat: 10.3932, lng: -75.4832, visitado: false, fecha: null, nota: "Pendiente." },
  { id: "l6", nombre: "Roma", ciudad: "Roma", pais: "Italia", lat: 41.9028, lng: 12.4964, visitado: false, fecha: null, nota: "Algún día." },
];

export const CANCIONES_DEMO: Cancion[] = [
  { id: "c1", titulo: "Nuestra canción", artista: "Monsieur Periné", spotify_id: null, portada_url: null, dedicada_por: "ambos", motivo: "La que sonaba la primera noche, y desde entonces no es de nadie más.", fecha: "2024-07-04", orden: 1 },
  { id: "c2", titulo: "Te Quiero", artista: "Hombres G", spotify_id: null, portada_url: null, dedicada_por: "a", motivo: "Te la mandé a las 2 de la mañana sin pensarlo mucho.", fecha: "2024-08-19", orden: 2 },
  { id: "c3", titulo: "Lo Que Siento", artista: "Cuco", spotify_id: null, portada_url: null, dedicada_por: "b", motivo: "Me la pusiste en el carro y no dijiste nada.", fecha: "2024-10-02", orden: 3 },
  { id: "c4", titulo: "Vale La Pena", artista: "Natalia Lafourcade", spotify_id: null, portada_url: null, dedicada_por: "ambos", motivo: "La del viaje a Paracas, cantada mal y a gritos.", fecha: "2024-11-16", orden: 4 },
  { id: "c5", titulo: "Antes de Ti", artista: "Esteman", spotify_id: null, portada_url: null, dedicada_por: "a", motivo: "Porque el título lo dice todo.", fecha: "2025-02-14", orden: 5 },
];

export const MOMENTOS_DEMO: Momento[] = [
  { id: "mm1", fecha: "2024-07-04", titulo: "El primer día", relato: "Quedamos para un café de una hora y nos fuimos a las once de la noche. No recuerdo de qué hablamos, recuerdo que no quería irme.", tipo: "primera_vez", place_id: "l1", song_id: "c1", destacado: true },
  { id: "mm2", fecha: "2024-08-19", titulo: "La noche que perdimos el último bus", relato: "Caminamos hasta tu casa porque ninguno de los dos quiso llamar un taxi.", tipo: "momento", place_id: "l1", song_id: "c2", destacado: false },
  { id: "mm3", fecha: "2024-11-16", titulo: "Paracas, el primer viaje", relato: "Tres días, una mochila cada uno y una playlist que todavía escuchamos.", tipo: "viaje", place_id: "l2", song_id: "c4", destacado: true },
  { id: "mm4", fecha: "2025-02-14", titulo: "El San Valentín del apagón", relato: "Se fue la luz justo cuando llegaba la comida. Cenamos con velas sin haberlo planeado.", tipo: "cita", place_id: "l1", song_id: "c5", destacado: false },
  { id: "mm5", fecha: "2025-04-12", titulo: "Cusco", relato: "Nos costó respirar los dos primeros días y nos reímos de eso los otros cinco.", tipo: "viaje", place_id: "l3", song_id: null, destacado: true },
  { id: "mm6", fecha: "2025-08-02", titulo: "Máncora", relato: "El mar, el sol y cero planes. El mejor viaje de todos.", tipo: "viaje", place_id: "l4", song_id: null, destacado: false },
];

export const MEDIOS_DEMO: Medio[] = [
  foto(1, { moment_id: "mm1", place_id: "l1", fecha: "2024-07-04", pie: "La primera foto juntos." }),
  foto(2, { moment_id: "mm1", place_id: "l1", fecha: "2024-07-04" }),
  foto(3, { moment_id: "mm2", place_id: "l1", fecha: "2024-08-19" }),
  foto(4, { moment_id: "mm3", place_id: "l2", fecha: "2024-11-16", pie: "Camino a la reserva." }),
  foto(5, { moment_id: "mm3", place_id: "l2", fecha: "2024-11-17" }),
  foto(6, { moment_id: "mm4", place_id: "l1", fecha: "2025-02-14" }),
  foto(7, { moment_id: "mm5", place_id: "l3", fecha: "2025-04-12", pie: "Plaza de Armas, seis de la tarde." }),
  foto(8, { moment_id: "mm5", place_id: "l3", fecha: "2025-04-14" }),
  foto(9, { moment_id: "mm6", place_id: "l4", fecha: "2025-08-02" }),
  foto(10, { moment_id: "mm6", place_id: "l4", fecha: "2025-08-03", pie: "Último día." }),
  foto(11, { fecha: "2025-10-11" }),
  foto(12, { fecha: "2025-12-01" }),
];

export const CARTAS_DEMO: Carta[] = [
  { id: "ca1", de: "Giovanni", titulo: "Para cuando lleguemos a los dos años", cuerpo: "Si estás leyendo esto, lo conseguimos. Te escribo desde el día en que terminé esta página...", abrir_el: "2026-07-04", abierta_en: null },
  { id: "ca2", de: "Sofía", titulo: "Ábrela un día malo", cuerpo: "No sé qué habrá pasado hoy, pero sé cómo te pones. Respira. Estoy aquí.", abrir_el: "2025-01-01", abierta_en: null },
];
