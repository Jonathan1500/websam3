import { createServiceClient } from "@/lib/supabase/server";

const BUCKET = "ai-designs";
const MAX_BYTES = 8 * 1024 * 1024;

/**
 * Descarga la imagen generada por Stitch y la guarda en Supabase Storage
 * para que el preview de la cotización no dependa de la URL temporal de Stitch.
 * Devuelve la URL pública permanente, o null si algo falla (el llamador debe
 * usar entonces la URL original de Stitch como respaldo).
 */
export async function persistDesignImage(
  imageUrl: string,
  jobToken: string,
  screenId: string
): Promise<string | null> {
  try {
    const safeToken = jobToken.replace(/[^A-Za-z0-9-]/g, "").slice(0, 64);
    const safeScreen = screenId.replace(/[^A-Za-z0-9-]/g, "").slice(0, 64);
    if (!safeToken || !safeScreen) return null;

    // Stitch usa FIFE URLs — pedir resolución alta (1200px ancho)
    const highResUrl = imageUrl.includes("=")
      ? imageUrl.replace(/=\w+(-\w+)*$/, "=w1200")
      : `${imageUrl}=w1200`;

    const res = await fetch(highResUrl);
    if (!res.ok) return null;

    const contentType = res.headers.get("content-type") || "image/png";
    if (!contentType.startsWith("image/")) return null;

    const buffer = Buffer.from(await res.arrayBuffer());
    if (buffer.length === 0 || buffer.length > MAX_BYTES) return null;

    const ext = contentType.includes("jpeg")
      ? "jpg"
      : contentType.includes("webp")
        ? "webp"
        : "png";
    const path = `${safeToken}/${safeScreen}.${ext}`;

    const supabase = await createServiceClient();
    const { error } = await supabase.storage
      .from(BUCKET)
      .upload(path, buffer, { contentType, upsert: true });

    if (error) {
      console.error("[design-storage] upload falló:", error.message);
      return null;
    }

    const { data } = supabase.storage.from(BUCKET).getPublicUrl(path);
    return data.publicUrl || null;
  } catch (e) {
    console.error("[design-storage] Error:", e);
    return null;
  }
}
