import nodemailer from "nodemailer";

export interface ContactEmailPayload {
  name: string;
  email: string;
  subject: string;
  message: string;
}

export function isSmtpConfigured(): boolean {
  return Boolean(
    process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS
  );
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function buildTransport() {
  const port = Number(process.env.SMTP_PORT || 587);
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
    connectionTimeout: 10_000,
    greetingTimeout: 10_000,
    socketTimeout: 15_000,
  });
}

/**
 * Envía los correos del formulario de contacto:
 * 1) Notificación al administrador (con replyTo del visitante).
 * 2) Respuesta automática al visitante (best-effort).
 *
 * Lanza excepción solo si falla la notificación al admin;
 * el auto-reply nunca rompe el envío.
 */
export async function sendContactEmails(
  payload: ContactEmailPayload,
  adminEmail?: string
): Promise<void> {
  if (!isSmtpConfigured()) return;

  const { name, email, subject, message } = payload;
  const transport = buildTransport();
  const from = `"SamDevGT" <${process.env.SMTP_USER}>`;
  const to = adminEmail?.trim() || process.env.SMTP_USER;

  await transport.sendMail({
    from,
    to,
    replyTo: email ? `"${name}" <${email}>` : undefined,
    subject: `[Contacto] ${subject}`,
    text: `Nombre: ${name}\nEmail: ${email}\nAsunto: ${subject}\n\n${message}`,
    html: `
      <div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111">
        <h2 style="margin:0 0 12px">Nuevo mensaje de contacto</h2>
        <p style="margin:0 0 4px"><strong>Nombre:</strong> ${escapeHtml(name)}</p>
        <p style="margin:0 0 4px"><strong>Email:</strong> ${escapeHtml(email)}</p>
        <p style="margin:0 0 4px"><strong>Asunto:</strong> ${escapeHtml(subject)}</p>
        <hr style="border:none;border-top:1px solid #ddd;margin:12px 0" />
        <p style="margin:0;white-space:pre-wrap">${escapeHtml(message)}</p>
      </div>`,
  });

  if (!email) return;

  try {
    await transport.sendMail({
      from,
      to: email,
      subject: `Recibí tu mensaje: ${subject}`,
      text:
        `Hola ${name},\n\n` +
        `Recibí tu mensaje y te responderé a la brevedad.\n\n` +
        `— SamDevGT`,
      html: `
        <div style="font-family:Arial,Helvetica,sans-serif;font-size:14px;color:#111">
          <p>Hola ${escapeHtml(name)},</p>
          <p>Recibí tu mensaje y te responderé a la brevedad.</p>
          <p style="color:#666"><em>Asunto: ${escapeHtml(subject)}</em></p>
          <p>— SamDevGT</p>
        </div>`,
    });
  } catch (error) {
    console.error("[Contact] Error en auto-reply:", error);
  }
}
