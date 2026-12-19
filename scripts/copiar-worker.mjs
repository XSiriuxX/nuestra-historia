/**
 * maplibre lanza su trabajo pesado en un Web Worker. El bundler no emite ese
 * archivo donde el navegador lo busca, así que la petición acaba en el 404 de
 * la app, que devuelve HTML, y el worker muere sin que el mapa llegue a nacer.
 *
 * Aquí se copia el worker a /public, y Mapa.tsx le dice a maplibre dónde está.
 * Se ejecuta antes de cada build para que no se quede atrás al actualizar.
 */
import { copyFileSync, mkdirSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";

const require = createRequire(import.meta.url);
const dist = dirname(require.resolve("maplibre-gl/package.json"));
const origen = join(dist, "dist", "maplibre-gl-worker.mjs");
const destino = join(process.cwd(), "public", "maplibre-worker.js");

mkdirSync(dirname(destino), { recursive: true });
copyFileSync(origen, destino);
console.log("worker de maplibre copiado a public/maplibre-worker.js");
