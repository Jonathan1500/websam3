import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createServerClientFromCookies } from "@/lib/mfa";
import { checkRateLimit, getClientIP } from "@/lib/rate-limit";

/**
 * POST /api/admin/mfa/verify  { factorId, code }
 * Finaliza el enrolamiento: valida el primer código TOTP con challengeAndVerify.
 * Al éxito la sesión sube a AAL2.
 */
export async function POST(request: Request): Promise<Response> {
  const { error } = await requireAdmin();
  if (error) return error;

  const rl = checkRateLimit(`mfa-verify:${getClientIP(request)}`, {
    windowMs: 15 * 60 * 1000,
    maxRequests: 10,
  });
  if (!rl.allowed) {
    return NextResponse.json(
      { error: "Demasiados intentos. Espera 15 minutos." },
      { status: 429 }
    );
  }

  try {
    const body = (await request.json().catch(() => null)) as
      | { factorId?: string; code?: string }
      | null;
    const factorId = body?.factorId?.trim();
    const code = body?.code?.replace(/\s+/g, "");
    if (!factorId || !code || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: "Código inválido. Deben ser 6 dígitos." }, { status: 400 });
    }

    const supabase = await createServerClientFromCookies();

    const { error: casError } = await supabase.auth.mfa.challengeAndVerify({ factorId, code });
    if (casError) {
      console.error("[MFA verify] challengeAndVerify error:", casError);
      return NextResponse.json({ error: "Código incorrecto o expirado." }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[MFA verify] unexpected:", e);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
