import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createServerClientFromCookies, sessionHasAal2 } from "@/lib/mfa";

/**
 * GET /api/admin/mfa/status
 * Estado MFA de la sesión actual: si está enrolado y si la sesión ya es AAL2.
 * Lo consulta el login para decidir si pedir código.
 */
export async function GET(): Promise<Response> {
  const { error } = await requireAdmin();
  if (error) return error;

  try {
    const supabase = await createServerClientFromCookies();
    const aal2 = await sessionHasAal2(supabase);

    const { data: factors } = await supabase.auth.mfa.listFactors();
    const verified = factors?.totp?.some((f) => f.status === "verified") ?? false;

    return NextResponse.json({ enrolled: verified, aal2 });
  } catch (e) {
    console.error("[MFA status] unexpected:", e);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
