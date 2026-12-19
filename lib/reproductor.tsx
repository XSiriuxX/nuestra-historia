"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import type { Cancion } from "./types";

const VOLUMEN = 0.3;
const CLAVE_SILENCIO = "nuestra-historia:musica-apagada";

type Estado = {
  lista: Cancion[];
  actual: Cancion | null;
  sonando: boolean;
  /** true mientras el navegador no nos deja arrancar sin un toque. */
  esperandoToque: boolean;
  poner: (c: Cancion) => void;
  alternar: () => void;
  siguiente: () => void;
  apagar: () => void;
};

const Contexto = createContext<Estado | null>(null);

export const useMusica = () => useContext(Contexto);

/** Las canciones con archivo subido; las demás no se pueden oír enteras. */
const conAudio = (lista: Cancion[]) => lista.filter((c) => Boolean(c.audio_url));

export default function ProveedorMusica({
  canciones,
  children,
}: {
  canciones: Cancion[];
  children: React.ReactNode;
}) {
  const audio = useRef<HTMLAudioElement | null>(null);
  const lista = useMemo(() => conAudio(canciones), [canciones]);

  const [actual, setActual] = useState<Cancion | null>(null);
  const [sonando, setSonando] = useState(false);
  const [esperandoToque, setEsperandoToque] = useState(false);
  const [apagada, setApagada] = useState(true);

  // Si la apagaste alguna vez, no vuelve a arrancar sola
  useEffect(() => {
    try {
      setApagada(window.localStorage.getItem(CLAVE_SILENCIO) === "1");
    } catch {
      setApagada(false);
    }
  }, []);

  const alAzar = useCallback(() => {
    if (lista.length === 0) return null;
    return lista[Math.floor(Math.random() * lista.length)];
  }, [lista]);

  const reproducir = useCallback(async (c: Cancion) => {
    const el = audio.current;
    if (!el || !c.audio_url) return false;
    if (el.src !== c.audio_url) el.src = c.audio_url;
    el.volume = VOLUMEN;
    try {
      await el.play();
      setSonando(true);
      setEsperandoToque(false);
      return true;
    } catch {
      // El navegador pide un gesto antes de dejar sonar nada
      setSonando(false);
      setEsperandoToque(true);
      return false;
    }
  }, []);

  // Al entrar: una al azar, bajita. Si el navegador no deja, se queda
  // esperando y arranca con el primer toque que haya en la pantalla.
  useEffect(() => {
    if (apagada || actual || lista.length === 0) return;
    const elegida = alAzar();
    if (!elegida) return;
    setActual(elegida);
    void reproducir(elegida);
  }, [apagada, actual, lista, alAzar, reproducir]);

  useEffect(() => {
    if (!esperandoToque || !actual) return;
    const arrancar = () => void reproducir(actual);
    window.addEventListener("pointerdown", arrancar, { once: true });
    window.addEventListener("keydown", arrancar, { once: true });
    return () => {
      window.removeEventListener("pointerdown", arrancar);
      window.removeEventListener("keydown", arrancar);
    };
  }, [esperandoToque, actual, reproducir]);

  const siguiente = useCallback(() => {
    if (lista.length === 0) return;
    const i = actual ? lista.findIndex((c) => c.id === actual.id) : -1;
    const proxima = lista[(i + 1) % lista.length];
    setActual(proxima);
    void reproducir(proxima);
  }, [actual, lista, reproducir]);

  const poner = useCallback(
    (c: Cancion) => {
      try {
        window.localStorage.removeItem(CLAVE_SILENCIO);
      } catch {
        /* da igual */
      }
      setApagada(false);
      if (actual?.id === c.id && sonando) {
        audio.current?.pause();
        setSonando(false);
        return;
      }
      setActual(c);
      void reproducir(c);
    },
    [actual, sonando, reproducir],
  );

  const alternar = useCallback(() => {
    const el = audio.current;
    if (!el || !actual) return;
    if (sonando) {
      el.pause();
      setSonando(false);
    } else {
      void reproducir(actual);
    }
  }, [actual, sonando, reproducir]);

  const apagar = useCallback(() => {
    audio.current?.pause();
    setSonando(false);
    setActual(null);
    setApagada(true);
    try {
      window.localStorage.setItem(CLAVE_SILENCIO, "1");
    } catch {
      /* da igual */
    }
  }, []);

  const valor = useMemo<Estado>(
    () => ({ lista, actual, sonando, esperandoToque, poner, alternar, siguiente, apagar }),
    [lista, actual, sonando, esperandoToque, poner, alternar, siguiente, apagar],
  );

  return (
    <Contexto.Provider value={valor}>
      {children}
      <audio
        ref={audio}
        preload="none"
        onEnded={siguiente}
        onPause={() => setSonando(false)}
        onPlay={() => setSonando(true)}
      />
    </Contexto.Provider>
  );
}
