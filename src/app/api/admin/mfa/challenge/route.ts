import { NextResponse } from "next/server";
import { requireAdmin } from "@/lib/admin-auth";
import { createServerClientFromCookies, sessionHasAal2 } from "@/lib/mfa";
import { checkRateLimit, getClientIP } from "@/lib/rate-limit";

/**
 * POST /api/admin/mfa/challenge  { code }
 * Segundo factor en logins posteriores: la sesión está en AAL1
 * (password OK) y sube a AAL2 validando el código TOTP.
 */
export async function POST(request: Request): Promise<Response> {
  const { error } = await requireAdmin();
  if (error) return error;

  const rl = checkRateLimit(`mfa-challenge:${getClientIP(request)}`, {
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

    // Si ya está en AAL2 (p. ej. re-intento tras refresh), responder OK.
    if (await sessionHasAal2(supabase)) {
      return NextResponse.json({ ok: true });
    }

    const { data: factors, error: listError } = await supabase.auth.mfa.listFactors();
    const factor = factors?.totp?.find((f) => f.status === "verified");
    if (listError || !factor) {
      return NextResponse.json({ error: "2FA no está configurado." }, { status: 400 });
    }

    const { error: casError } = await supabase.auth.mfa.challengeAndVerify({
      factorId: factor.id,
      code,
    });
    if (casError) {
      console.error("[MFA challenge] error:", casError);
      return NextResponse.json({ error: "Código incorrecto o expirado." }, { status: 400 });
    }

    return NextResponse.json({ ok: true });
  } catch (e) {
    console.error("[MFA challenge] unexpected:", e);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
