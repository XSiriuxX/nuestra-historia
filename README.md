# Giovanni & Sofía — nuestra historia

**En línea: https://nuestra-historia-de-amor-gs.vercel.app**

Una app web pensada para el móvil donde guardar todo lo vivido en una relación:
momentos, fotos, vídeos, canciones dedicadas, lugares visitados y cartas que se
abren en una fecha futura.

Funciona **sin configurar nada**: si no hay credenciales, se muestra con
contenido de ejemplo para que puedas verla ya.

```bash
npm install
npm run dev     # http://localhost:3000
```

---

## Qué tiene

| Pantalla | Qué hace |
| --- | --- |
| **Inicio** | Contador de días juntos, el hito más próximo, «hoy hace un año», la foto del día y un botón que abre un recuerdo al azar. El día de un aniversario cae confeti. |
| **Historia** | Línea de tiempo vertical con los momentos y los hitos (100 días, 1 año, 1.000 días…) intercalados solos. |
| **Galería** | Todas las fotos y vídeos agrupados por mes, visor a pantalla completa con zoom, y un «modo historias» que las pasa solas. |
| **Canciones** | Las de los dos, las que él dedicó y las que ella dedicó, con el motivo y el reproductor de Spotify. |
| **Mapa** | Mapa interactivo con los sitios visitados y los pendientes. |
| **Cartas** | Cartas bloqueadas con candado hasta su fecha de apertura. |
| **Añadir** | Panel privado tras inicio de sesión, con subida de archivos por arrastrar y soltar. |
| **Carga masiva** | `/admin/masiva`: cientos de fotos de una vez, comprimidas en el navegador a 2400 px, subidas de cuatro en cuatro, con la fecha de cada archivo. |

Detalles escondidos: la **primera visita** muestra una intro animada, y
**mantener pulsado el contador** dos segundos revela un mensaje.

---

## Stack

- **Next.js 16** (App Router) + React 19 + TypeScript
- **Tailwind CSS 4** con la paleta en `app/globals.css`
- **Supabase** — base de datos Postgres y login por enlace mágico
- **Cloudflare R2** — fotos y vídeos (10 GB gratis, salida de datos sin coste)
- **Motion**, **Embla**, **yet-another-react-lightbox**, **MapLibre**
- Fuentes autoalojadas (Cormorant Garamond + Jost): no depende de Google

---

## Puesta en marcha

### 1. Supabase

1. Crea un proyecto en [supabase.com](https://supabase.com) (plan gratuito).
2. Abre **SQL Editor** y pega entero el contenido de `supabase/schema.sql`. Dale a *Run*.
3. En **Project Settings → API** copia `Project URL` y la clave `anon public`.
4. En **Authentication → Providers → Email**, deja activado *Email*. Con eso basta:
   el acceso es por enlace mágico, sin contraseñas.
5. En **Authentication → URL Configuration**, añade a *Redirect URLs*:
   `http://localhost:3000/**` y, cuando la despliegues, `https://tu-dominio.vercel.app/**`.

### 2. Cloudflare R2

1. En el panel de Cloudflare, **R2 → Create bucket**. Llámalo `nuestra-historia`.
2. **R2 → Manage API Tokens → Create API Token**, permiso *Object Read & Write*.
   Guarda el *Access Key ID* y el *Secret Access Key*. El *Account ID* está en
   la portada de R2.
3. Haz público el bucket: **Settings → Public access**. Puedes usar el dominio
   `r2.dev` que te da Cloudflare o conectar un subdominio propio.
4. **Muy importante** — en **Settings → CORS Policy** del bucket, pega esto
   (cambia el dominio por el tuyo cuando lo tengas):

```json
[
  {
    "AllowedOrigins": ["http://localhost:3000", "https://tu-dominio.vercel.app"],
    "AllowedMethods": ["PUT", "GET", "HEAD"],
    "AllowedHeaders": ["*"],
    "MaxAgeSeconds": 3600
  }
]
```

Sin esto, las subidas fallan desde el navegador.

### 3. Variables de entorno

Copia `.env.example` a `.env.local` y rellena los siete valores.
En Vercel, los mismos en **Settings → Environment Variables**.

### 4. Desplegar en Vercel

1. Sube el repositorio a GitHub.
2. En [vercel.com](https://vercel.com) → **Add New → Project** → importa el repo.
3. Pega las variables de entorno. Deploy.
4. Vuelve a Supabase y añade la URL definitiva a *Redirect URLs*, y a R2 la URL
   definitiva en *AllowedOrigins*.

A partir de ahí, cada `git push` publica sola.

---

## Personalizar

- **Nombres y fecha de inicio**: `lib/pareja.ts`. También se pueden cambiar
  desde la tabla `settings` de Supabase, que manda sobre el archivo.
- **Colores**: las variables de `:root` y `.dark` al principio de `app/globals.css`.
- **El mensaje secreto**: en `app/page.tsx`, la propiedad `mensaje` de `<Secreto>`.
- **Los hitos que se celebran**: `HITOS_DIAS` en `lib/pareja.ts`.

---

## Cómo llenarla

El orden que menos trabajo da:

1. **Ajustes** — ya vienen puestos con el SQL.
2. **Lugares** — en Google Maps, clic derecho sobre el punto y se copian las
   coordenadas. Pégalas tal cual (`-12.1211, -77.0297`) en el formulario.
3. **Canciones** — pega la URL entera de Spotify, la app extrae el identificador.
4. **Momentos** — primero los grandes, luego los pequeños.
5. **Fotos y vídeos** — por lotes, asignándolos a su momento al subirlos.
6. **Cartas** — al final, con calma.

### Comprime antes de subir

Con 10 GB y vídeos de iPhone sin tocar, se llena en una tarde.
Con [ffmpeg](https://ffmpeg.org):

```bash
# vídeos a 1080p: suelen quedar en un 10-15% del peso original
for f in *.MOV; do
  ffmpeg -i "$f" -vf scale=-2:1080 -c:v libx264 -crf 24 -preset slow \
         -c:a aac -b:a 128k "${f%.MOV}.mp4"
done

# una miniatura por vídeo (es lo que se ve en la cuadrícula)
ffmpeg -i video.mp4 -ss 00:00:01 -vframes 1 -vf scale=600:-2 video-thumb.jpg
```

Así, 10 GB dan para unas 3.000 fotos y 200 vídeos de un minuto.

---

## Instalarla en el iPhone

Abre la web en Safari → **Compartir** → **Añadir a pantalla de inicio**.
Queda con su icono, a pantalla completa y sin barra del navegador.

---

## Estructura

```
app/
  page.tsx            inicio
  historia/           línea de tiempo
  galeria/            cuadrícula + visor + modo historias
  momento/[id]/       detalle de un momento
  canciones/  mapa/  cartas/
  admin/              panel privado
  api/upload/         firma las subidas a R2
  auth/callback/      vuelta del enlace mágico
components/           UI y animaciones
lib/
  pareja.ts           nombres, fecha de inicio, hitos
  datos.ts            todas las consultas (con contenido de ejemplo de reserva)
  fechas.ts           días juntos, hitos, «hoy hace un año»
  r2.ts               almacenamiento de archivos
  supabase/           clientes de navegador y servidor
supabase/schema.sql   la base de datos entera
```

---

## Notas

- La tabla `media` guarda solo URLs: las imágenes nunca entran en la base de datos.
- Las políticas de seguridad dejan **leer a cualquiera con el enlace** y
  **escribir solo a quien inicie sesión**. Se puede compartir sin riesgo.
- Supabase **pausa los proyectos gratuitos tras 7 días sin consultas**. Ya hay un
  cron en `vercel.json` que llama a `/api/cron/despertar` cada día a las 14:00 UTC
  (09:00 en Lima) y hace una consulta mínima, así que el proyecto no se duerme.
  Si quieres cerrar esa ruta, crea la variable `CRON_SECRET` en Vercel: la ruta
  pasará a exigir la cabecera que Vercel envía y rechazará todo lo demás.
- El mapa usa [OpenFreeMap](https://openfreemap.org), que no pide clave de API.
- Exporta la base de datos a `.sql` de vez en cuando, y guarda los originales de
  las fotos en otro sitio: R2 es la copia que sirve la app, no el archivo maestro.
