import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createServerClientFromCookies } from "@/lib/mfa";
import { checkRateLimit, getClientIP } from "@/lib/rate-limit";

/**
 * POST /api/admin/mfa/unenroll  { code }
 * Desactiva 2FA. Exige un código TOTP válido para evitar que alguien
 * con la sesión robada pueda quitar el segundo factor.
 */
export async function POST(request: Request): Promise<Response> {
  const { error } = await requireAdmin();
  if (error) return error;

  const rl = checkRateLimit(`mfa-unenroll:${getClientIP(request)}`, {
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
    const body = (await request.json().catch(() => null)) as { code?: string } | null;
    const code = body?.code?.replace(/\s+/g, "");
    if (!code || !/^\d{6}$/.test(code)) {
      return NextResponse.json({ error: "Código inválido. Deben ser 6 dígitos." }, { status: 400 });
    }

    const supabase = await createServerClientFromCookies();

    const { data: factors, error: listError } = await supabase.auth.mfa.listFactors();
    const factor = factors?.totp?.find((f) => f.status === "verified");
    if (listError || !factor) {
      return NextResponse.json({ error: "No tienes 2FA activo." }, { status: 400 });
    }

    // Validar el código ANTES de desactivar
    const { error: casError } = await supabase.auth.mfa.challengeAndVerify({
      factorId: factor.id,
      code,
    });
    if (casError) {
      return NextResponse.json({ error: "Código incorrecto o expirado." }, { status: 400 });
    }

    const { error: unenrollError } = await supabase.auth.mfa.unenroll({ factorId: factor.id });
    if (unenrollError) {
      console.error("[MFA unenroll] error:", unenrollError);
      return NextResponse.json({ error: "No se pudo desactivar 2FA." }, { status: 500 });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[MFA unenroll] unexpected:", e);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
