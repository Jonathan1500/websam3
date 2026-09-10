const TELEGRAM_API_BASE = "https://api.telegram.org";

function getToken(): string {
  const token = process.env.TELEGRAM_BOT_TOKEN;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN is not set");
  return token;
}

function botUrl(method: string): string {
  return `${TELEGRAM_API_BASE}/bot${getToken()}/${method}`;
}

interface TelegramApiResponse<T = unknown> {
  ok: boolean;
  description?: string;
  result?: T;
}

interface MessageOptions {
  parse_mode?: "HTML" | "Markdown" | "MarkdownV2";
  reply_markup?: Record<string, unknown>;
}

async function callTelegram<T = unknown>(
  method: string,
  body?: Record<string, unknown>
): Promise<T> {
  const res = await fetch(botUrl(method), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: body ? JSON.stringify(body) : undefined,
  });

  const data: TelegramApiResponse<T> = await res.json();

  if (!data.ok) {
    console.error(`[Telegram] ${method} failed:`, data.description);
    throw new Error(`Telegram API error: ${data.description}`);
  }

  return data.result as T;
}

export async function sendMessage(
  chatId: number,
  text: string,
  options?: MessageOptions
): Promise<void> {
  await callTelegram("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: options?.parse_mode ?? "HTML",
    ...(options?.reply_markup && { reply_markup: options.reply_markup }),
  });
}

export async function sendPhoto(
  chatId: number,
  photo: string,
  caption?: string
): Promise<void> {
  await callTelegram("sendPhoto", {
    chat_id: chatId,
    photo,
    ...(caption && { caption, parse_mode: "HTML" }),
  });
}

export async function sendDocument(
  chatId: number,
  document: string,
  caption?: string
): Promise<void> {
  await callTelegram("sendDocument", {
    chat_id: chatId,
    document,
    ...(caption && { caption, parse_mode: "HTML" }),
  });
}

export async function answerCallbackQuery(
  callbackQueryId: string,
  text?: string
): Promise<void> {
  await callTelegram("answerCallbackQuery", {
    callback_query_id: callbackQueryId,
    ...(text && { text, show_alert: false }),
  });
}

export async function editMessageText(
  chatId: number,
  messageId: number,
  text: string,
  options?: MessageOptions
): Promise<void> {
  await callTelegram("editMessageText", {
    chat_id: chatId,
    message_id: messageId,
    text,
    parse_mode: options?.parse_mode ?? "HTML",
    ...(options?.reply_markup && { reply_markup: options.reply_markup }),
  });
}

export async function setWebhook(
  url: string,
  secretToken: string
): Promise<boolean> {
  return await callTelegram<boolean>("setWebhook", {
    url,
    secret_token: secretToken,
    allowed_updates: ["message", "callback_query"],
  });
}

export async function getWebhookInfo(): Promise<{
  url: string;
  has_custom_certificate: boolean;
  pending_update_count: number;
  last_error_date?: number;
  last_error_message?: string;
}> {
  return await callTelegram("getWebhookInfo");
}

export async function sendDocumentBuffer(
  chatId: number,
  buffer: ArrayBuffer,
  filename: string,
  caption?: string
): Promise<void> {
  const token = getToken();
  const url = `${TELEGRAM_API_BASE}/bot${token}/sendDocument`;

  // Build multipart/form-data manually for Node.js compatibility
  const boundary = `----FormBoundary${crypto.randomUUID()}`;
  const parts: (Uint8Array | string)[] = [];

  function addField(name: string, value: string) {
    parts.push(
      `--${boundary}\r\nContent-Disposition: form-data; name="${name}"\r\n\r\n${value}\r\n`
    );
  }

  addField("chat_id", chatId.toString());
  if (caption) addField("caption", caption);
  addField("parse_mode", "HTML");

  // File part
  const pdfBytes = new Uint8Array(buffer);
  const fileHeader = `--${boundary}\r\nContent-Disposition: form-data; name="document"; filename="${filename}"\r\nContent-Type: application/pdf\r\n\r\n`;
  const fileFooter = `\r\n--${boundary}--\r\n`;

  const encoder = new TextEncoder();
  const bodyParts: Uint8Array[] = [];
  for (const p of parts) {
    bodyParts.push(typeof p === "string" ? encoder.encode(p) : p);
  }
  bodyParts.push(encoder.encode(fileHeader));
  bodyParts.push(pdfBytes);
  bodyParts.push(encoder.encode(fileFooter));

  // Concatenate into a single buffer
  const totalLength = bodyParts.reduce((sum, p) => sum + p.length, 0);
  const body = new Uint8Array(totalLength);
  let offset = 0;
  for (const p of bodyParts) {
    body.set(p, offset);
    offset += p.length;
  }

  console.log(`[Telegram] sendDocumentBuffer: chatId=${chatId}, filename=${filename}, size=${buffer.byteLength} bytes`);

  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": `multipart/form-data; boundary=${boundary}` },
    body,
  });

  const data: TelegramApiResponse = await res.json();
  if (!data.ok) {
    console.error(`[Telegram] sendDocument failed:`, data.description, `(status ${res.status})`);
    throw new Error(`Telegram API error: ${data.description}`);
  }
  console.log(`[Telegram] sendDocument OK: message_id=${(data as { result?: { message_id?: number } }).result?.message_id}`);
}

export async function getFileUrl(fileId: string): Promise<string> {
  const file = await callTelegram<{ file_path: string }>("getFile", {
    file_id: fileId,
  });
  return `${TELEGRAM_API_BASE}/file/bot${getToken()}/${file.file_path}`;
}
