import { z } from "zod";
import { NextResponse } from "next/server";
import { createServiceClient } from "@/lib/supabase/server";
import { checkRateLimit, getClientIP } from "@/lib/rate-limit";
import { sendMessage } from "@/telegram/bot";
import { sendContactEmails } from "@/lib/email";

const contactSchema = z.object({
  name: z.string().trim().min(2, "Nombre muy corto").max(100),
  email: z.string().trim().email().max(200),
  subject: z.string().trim().min(3).max(200),
  message: z.string().trim().min(10).max(5000),
});

export async function POST(request: Request): Promise<Response> {
  try {
    // Rate limit: 5 mensajes por hora por IP
    const ip = getClientIP(request);
    const rl = checkRateLimit(`contact:${ip}`, { windowMs: 60 * 60 * 1000, maxRequests: 5 });
    if (!rl.allowed) {
      return NextResponse.json(
        { error: "Demasiados mensajes enviados. Intenta de nuevo más tarde." },
        { status: 429 }
      );
    }

    const body = await request.json().catch(() => null);
    const parsed = contactSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json(
        { error: "Datos inválidos. Verifica los campos e intenta de nuevo." },
        { status: 400 }
      );
    }
    const { name, email, subject, message } = parsed.data;

    // 1. Guardar en Supabase (tabla leads) para que aparezca en el admin.
    //    No es crítico: si falla, el Telegram se envía igual.
    try {
      const supabase = await createServiceClient();
      await supabase.from("leads").insert({
        service: "other",
        status: "new",
        source: "web",
        notes:
          `📩 CONTACTO\n` +
          `Nombre: ${name}\n` +
          `Email: ${email}\n` +
          `Asunto: ${subject}\n\n` +
          message,
      });
    } catch (dbError) {
      console.error("[Contact] Error guardando lead:", dbError);
    }

    // 2. Notificar a Telegram (mensaje al admin)
    const adminChatId = process.env.TELEGRAM_ADMIN_CHAT_ID;
    if (adminChatId) {
      const msg =
        `📩 <b>Nuevo mensaje de contacto</b>\n\n` +
        `👤 ${name}\n` +
        `✉️ ${email}\n` +
        `📌 ${subject}\n\n` +
        `${message.slice(0, 3000)}${message.length > 3000 ? "…" : ""}`;
      try {
        await sendMessage(Number(adminChatId), msg, { parse_mode: "HTML" });
      } catch (tgError) {
        console.error("[Contact] Error enviando a Telegram:", tgError);
      }
    } else {
      console.error("[Contact] TELEGRAM_ADMIN_CHAT_ID no está configurado");
    }

    // 3. Enviar correos por SMTP (si está configurado): notificación al
    //    admin + auto-respuesta al visitante. Best-effort como Telegram.
    try {
      await sendContactEmails(
        { name, email, subject, message },
        process.env.ADMIN_EMAIL
      );
    } catch (mailError) {
      console.error("[Contact] Error enviando correo SMTP:", mailError);
    }

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("[Contact] Error inesperado:", error);
    return NextResponse.json(
      { error: "Error interno. Intenta de nuevo o escríbeme por Telegram." },
      { status: 500 }
    );
  }
}
