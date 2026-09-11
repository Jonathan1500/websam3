import { NextRequest, NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { requireAdminAal2 } from "@/lib/admin-auth";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

// Estados válidos según el ENUM quote_status de la BD
const VALID_STATUSES = new Set([
  "draft",
  "sent",
  "viewed",
  "accepted",
  "rejected",
  "expired",
]);

export async function GET() {
  // Solo sesiones autenticadas pueden leer cotizaciones (PII)
  const { error } = await requireAdminAal2();
  if (error) return error;

  try {
    const supabase = await createServiceClient();

    const { data: quotes, error: qError } = await supabase
      .from("quotes")
      .select("*")
      .order("created_at", { ascending: false });

    if (qError) {
      console.error("[Admin API] Quotes error:", qError.message);
      return NextResponse.json({ error: qError.message }, { status: 500 });
    }

    // Fetch lead names from clients
    const leadIds = [...new Set((quotes ?? []).map((q: { lead_id: string }) => q.lead_id).filter(Boolean))];
    const leadMap: Record<string, string> = {};

    if (leadIds.length > 0) {
      const { data: leads } = await supabase
        .from("leads")
        .select("id, client_id")
        .in("id", leadIds);

      const clientIds = [...new Set((leads ?? []).map((l: { client_id: string }) => l.client_id).filter(Boolean))];

      if (clientIds.length > 0) {
        const { data: clients } = await supabase
          .from("clients")
          .select("id, name")
          .in("id", clientIds);

        const clientMap: Record<string, string> = {};
        (clients ?? []).forEach((c: { id: string; name: string }) => { clientMap[c.id] = c.name; });

        (leads ?? []).forEach((l: { id: string; client_id: string }) => {
          leadMap[l.id] = clientMap[l.client_id] ?? "Sin nombre";
        });
      }
    }

    const enriched = (quotes ?? []).map((q: Record<string, unknown>) => ({
      ...q,
      lead: { name: leadMap[q.lead_id as string] ?? "Sin nombre" },
    }));

    return NextResponse.json({ quotes: enriched });
  } catch (err) {
    console.error("[Admin API] Error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}

export async function PATCH(request: NextRequest) {
  // Solo sesiones autenticadas pueden modificar cotizaciones
  const { error } = await requireAdminAal2();
  if (error) return error;

  try {
    const body = await request.json();
    const { id, status } = body;

    if (
      typeof id !== "string" ||
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id) ||
      typeof status !== "string" ||
      !VALID_STATUSES.has(status)
    ) {
      return NextResponse.json(
        { error: "id (uuid) y status válidos requeridos" },
        { status: 400 }
      );
    }

    const supabase = await createServiceClient();
    const { error } = await supabase
      .from("quotes")
      .update({ status, updated_at: new Date().toISOString() })
      .eq("id", id);

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ success: true });
  } catch (err) {
    console.error("[Admin API] PATCH error:", err);
    return NextResponse.json({ error: "Internal error" }, { status: 500 });
  }
}
