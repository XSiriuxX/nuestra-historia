import { S3Client, DeleteObjectCommand } from "@aws-sdk/client-s3";

export const hayR2 = Boolean(
  process.env.R2_ACCOUNT_ID &&
    process.env.R2_ACCESS_KEY_ID &&
    process.env.R2_SECRET_ACCESS_KEY &&
    process.env.R2_BUCKET,
);

export const CUBO = process.env.R2_BUCKET ?? "";

export const URL_PUBLICA = (process.env.NEXT_PUBLIC_R2_PUBLIC_URL ?? "").replace(/\/$/, "");

export function clienteR2() {
  if (!hayR2) throw new Error("Faltan las variables de entorno de Cloudflare R2");
  return new S3Client({
    region: "auto",
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID!,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY!,
    },
  });
}

export function urlPublica(clave: string) {
  return `${URL_PUBLICA}/${clave}`;
}

/** Nombre de archivo seguro y unico dentro del cubo. */
export function claveParaArchivo(nombre: string) {
  const limpio = nombre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .replace(/[^a-zA-Z0-9._-]/g, "-")
    .replace(/-+/g, "-")
    .toLowerCase();
  const sello = Date.now().toString(36);
  const azar = Math.random().toString(36).slice(2, 8);
  return `${new Date().getFullYear()}/${sello}-${azar}-${limpio}`;
}

export async function borrarDeR2(clave: string) {
  const cliente = clienteR2();
  await cliente.send(new DeleteObjectCommand({ Bucket: CUBO, Key: clave }));
}
