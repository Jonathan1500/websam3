import { NextResponse } from "next/server";
import QRCode from "qrcode";
import { requireAdmin } from "@/lib/admin-auth";
import { createServerClientFromCookies } from "@/lib/mfa";
import { checkRateLimit, getClientIP } from "@/lib/rate-limit";

/**
 * POST /api/admin/mfa/enroll
 * Inicia el enrolamiento TOTP del usuario autenticado (AAL1 suficiente aquí).
 * Retorna factorId + QR (data URL PNG) + secreto para entrada manual.
 * Rechaza si ya existe un factor verificado (usar unenroll con código primero).
 */
export async function POST(request: Request): Promise<Response> {
  const { user, error } = await requireAdmin();
  if (error) return error;

  const rl = checkRateLimit(`mfa-enroll:${getClientIP(request)}`, {
    windowMs: 60 * 60 * 1000,
    maxRequests: 5,
  });
  if (!rl.allowed) {
    return NextResponse.json({ error: "Demasiados intentos. Espera un minuto." }, { status: 429 });
  }

  try {
    const supabase = await createServerClientFromCookies();

    // ¿Ya tiene un factor verificado? Entonces no re-enrolar por esta vía.
    const { data: factors } = await supabase.auth.mfa.listFactors();
    const verified = factors?.totp?.find((f) => f.status === "verified");
    if (verified) {
      return NextResponse.json(
        { error: "Ya tienes 2FA activo. Para cambiarlo, primero desactívalo con un código válido." },
        { status: 409 }
      );
    }

    // Limpiar enrolamientos incompletos previos (unverified).
    // factors.totp solo expone factores verificados; los unverified están en .all
    for (const f of factors?.all ?? []) {
      if (f.factor_type === "totp" && f.status === "unverified") {
        await supabase.auth.mfa.unenroll({ factorId: f.id });
      }
    }

    const { data, error: enrollError } = await supabase.auth.mfa.enroll({
      factorType: "totp",
      friendlyName: "SamDevGT Admin",
    });
    if (enrollError || !data) {
      console.error("[MFA enroll] error:", enrollError);
      return NextResponse.json({ error: "No se pudo iniciar el enrolamiento." }, { status: 500 });
    }

    const secret = data.totp.secret;
    // otpauth URI: usa el que devuelve Supabase; fallback construido a mano
    const issuer = "SamDevGT Admin";
    const uri =
      data.totp.uri ||
      `otpauth://totp/${encodeURIComponent(issuer)}:${encodeURIComponent(
        user.email ?? "admin"
      )}?secret=${secret}&issuer=${encodeURIComponent(issuer)}`;

    const qrDataUrl = await QRCode.toDataURL(uri, { width: 240, margin: 1 });

    return NextResponse.json({ factorId: data.id, qrDataUrl, secret });
  } catch (e) {
    console.error("[MFA enroll] unexpected:", e);
    return NextResponse.json({ error: "Error interno." }, { status: 500 });
  }
}
