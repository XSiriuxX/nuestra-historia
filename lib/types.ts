export type Ajustes = {
  id: number;
  nombre_a: string;
  nombre_b: string;
  fecha_inicio: string;
  foto_portada: string | null;
};

export type TipoMomento =
  | "momento"
  | "viaje"
  | "cita"
  | "primera_vez"
  | "concierto"
  | "aniversario"
  | "familia";

export type Lugar = {
  id: string;
  nombre: string;
  ciudad: string | null;
  pais: string | null;
  lat: number;
  lng: number;
  visitado: boolean;
  fecha: string | null;
  nota: string | null;
};

export type Cancion = {
  id: string;
  titulo: string;
  artista: string;
  spotify_id: string | null;
  portada_url: string | null;
  /** Archivo en R2: lo que permite oírla entera y no solo el trozo de Spotify. */
  audio_url?: string | null;
  audio_clave?: string | null;
  dedicada_por: "a" | "b" | "ambos";
  motivo: string | null;
  fecha: string | null;
  orden: number;
};

export type Medio = {
  id: string;
  url: string;
  thumb_url: string | null;
  /** Ruta del archivo dentro del cubo de R2, para poder borrarlo. */
  clave?: string | null;
  tipo: "foto" | "video";
  ancho: number | null;
  alto: number | null;
  fecha: string | null;
  pie: string | null;
  moment_id: string | null;
  place_id: string | null;
  lat: number | null;
  lng: number | null;
  creado_en: string;
};

export type Momento = {
  id: string;
  fecha: string;
  titulo: string;
  relato: string | null;
  tipo: TipoMomento;
  place_id: string | null;
  song_id: string | null;
  destacado: boolean;
};

export type MomentoCompleto = Momento & {
  lugar: Lugar | null;
  cancion: Cancion | null;
  medios: Medio[];
};

export type Carta = {
  id: string;
  de: string;
  titulo: string;
  cuerpo: string;
  abrir_el: string;
  abierta_en: string | null;
};

export const ETIQUETA_TIPO: Record<TipoMomento, string> = {
  momento: "Momento",
  viaje: "Viaje",
  cita: "Cita",
  primera_vez: "Primera vez",
  concierto: "Concierto",
  aniversario: "Aniversario",
  familia: "Familia",
};

export const ICONO_TIPO: Record<TipoMomento, string> = {
  momento: "✶",
  viaje: "✈",
  cita: "❀",
  primera_vez: "✦",
  concierto: "♪",
  aniversario: "♡",
  familia: "☼",
};
