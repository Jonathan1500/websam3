import { createServiceClient } from "@/lib/supabase/server";

const TABLE = "generated_designs";

/**
 * Genera un ID corto de 8 caracteres (alfanumérico) para un diseño.
 */
function generateDesignId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < 8; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

/**
 * Guarda la metadata de un diseño generado en la tabla generated_designs.
 * Devuelve el designId único o null si falla.
 */
export async function saveDesign(params: {
  stitchScreenId: string;
  stitchProjectId?: string;
  projectName?: string;
  previewUrl: string;
  designUrl?: string;
  colors?: { primary: string; secondary: string; accent: string };
  prompt?: string;
  service?: string;
  style?: string;
}): Promise<string | null> {
  try {
    const designId = generateDesignId();
    const supabase = await createServiceClient();

    const { error } = await supabase.from(TABLE).insert({
      id: designId,
      stitch_screen_id: params.stitchScreenId,
      stitch_project_id: params.stitchProjectId || null,
      project_name: params.projectName || null,
      preview_url: params.previewUrl,
      design_url: params.designUrl || null,
      colors: params.colors || null,
      prompt: params.prompt || null,
      service: params.service || null,
      style: params.style || null,
      status: "completed",
    });

    if (error) {
      console.error("[design-store] insert error:", error.message);
      return null;
    }

    return designId;
  } catch (e) {
    console.error("[design-store] Error:", e);
    return null;
  }
}

/**
 * Obtiene la metadata de un diseño por su ID público.
 */
export async function getDesign(designId: string) {
  try {
    const supabase = await createServiceClient();
    const { data, error } = await supabase
      .from(TABLE)
      .select("*")
      .eq("id", designId)
      .single();

    if (error || !data) return null;
    return data;
  } catch {
    return null;
  }
}
