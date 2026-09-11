import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { requireAdminAal2 } from "@/lib/admin-auth";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Estados válidos según el ENUM project_status de la BD
const VALID_STATUSES = [
  "new",
  "analyzing",
  "quote_ready",
  "contacted",
  "negotiation",
  "approved",
  "rejected",
  "development",
  "completed",
] as const;

const UUID_RE =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;

const CreateProjectSchema = z.object({
  name: z.string().trim().min(2).max(200),
  description: z.string().trim().max(2000).optional().default(""),
  technology: z.string().trim().max(300).optional().default(""),
  status: z.enum(VALID_STATUSES).optional().default("development"),
  estimated_hours: z.coerce.number().min(0).max(10000).optional().nullable(),
  start_date: z
    .string()
    .regex(DATE_RE, "start_date debe ser YYYY-MM-DD")
    .optional()
    .nullable(),
  end_date: z
    .string()
    .regex(DATE_RE, "end_date debe ser YYYY-MM-DD")
    .optional()
    .nullable(),
});

/** POST /api/admin/projects — crear un proyecto manualmente. */
export async function POST(request: NextRequest): Promise<Response> {
  const { error } = await requireAdminAal2();
  if (error) return error;

  try {
    const body = await request.json().catch(() => null);
    const parsed = CreateProjectSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos.", details: parsed.error.flatten() },
        { status: 400 }
      );
    }
    const data = parsed.data;

    const supabase = await createServiceClient();
    const { data: project, error: insertError } = await supabase
      .from("projects")
      .insert({
        name: data.name,
        description: data.description || null,
        technology: data.technology || null,
        status: data.status,
        estimated_hours: data.estimated_hours ?? null,
        start_date: data.start_date || null,
        end_date: data.end_date || null,
      })
      .select("id, name, status")
      .single();

    if (insertError || !project) {
      console.error("[Admin API] create project error:", insertError?.message);
      return NextResponse.json(
        { error: "No se pudo crear el proyecto." },
        { status: 500 }
      );
    }

    return NextResponse.json({ project }, { status: 201 });
  } catch (err) {
    console.error("[Admin API] projects POST unexpected:", err);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}

/** PATCH /api/admin/projects — cambiar estado de un proyecto. */
export async function PATCH(request: NextRequest): Promise<Response> {
  const { error } = await requireAdminAal2();
  if (error) return error;

  try {
    const body = (await request.json().catch(() => null)) as {
      id?: string;
      status?: string;
    } | null;
    const id = body?.id;
    const status = body?.status;

    if (
      typeof id !== "string" ||
      !UUID_RE.test(id) ||
      typeof status !== "string" ||
      !VALID_STATUSES.includes(status as (typeof VALID_STATUSES)[number])
    ) {
      return NextResponse.json(
        { error: "id (uuid) y status válidos requeridos" },
        { status: 400 }
      );
    }

    const supabase = await createServiceClient();
    const { error: updateError } = await supabase
      .from("projects")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (updateError) {
      console.error("[Admin API] project PATCH error:", updateError.message);
      return NextResponse.json({ error: updateError.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[Admin API] projects PATCH unexpected:", err);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
