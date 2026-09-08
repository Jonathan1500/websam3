import { getFileUrl } from "@/telegram/bot";
import { createServiceClient } from "@/lib/supabase/server";

const ALLOWED_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
  "text/csv",
]);

const DEFAULT_MAX_SIZE = 20 * 1024 * 1024;

export async function downloadTelegramFile(fileId: string): Promise<Buffer> {
  const fileUrl = await getFileUrl(fileId);
  const res = await fetch(fileUrl);
  if (!res.ok) {
    throw new Error(`Failed to download Telegram file: ${res.status}`);
  }
  const arrayBuffer = await res.arrayBuffer();
  return Buffer.from(arrayBuffer);
}

export async function uploadToSupabase(
  buffer: Buffer,
  filename: string,
  bucket = "client-files",
  contentType?: string
): Promise<string> {
  const supabase = await createServiceClient();
  const timestamp = Date.now();
  const safeName = filename.replace(/[^a-zA-Z0-9._-]/g, "_");
  const storagePath = `telegram/${timestamp}_${safeName}`;

  const { error } = await supabase.storage
    .from(bucket)
    .upload(storagePath, buffer, {
      contentType: contentType ?? "application/octet-stream",
      upsert: false,
    });

  if (error) {
    throw new Error(`Supabase storage upload failed: ${error.message}`);
  }

  return storagePath;
}

export function validateFileType(mimeType: string): boolean {
  return ALLOWED_MIME_TYPES.has(mimeType);
}

export function validateFileSize(size: number, maxSize = DEFAULT_MAX_SIZE): boolean {
  return size > 0 && size <= maxSize;
}
