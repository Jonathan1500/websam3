import { handleStart, handleMessage, handleCallbackQuery, handleDocument } from "@/telegram/handlers";

interface TelegramUpdate {
  update_id: number;
  message?: {
    chat: { id: number };
    text?: string;
    from?: { first_name?: string };
    document?: {
      file_id: string;
      file_name?: string;
      mime_type?: string;
      file_size?: number;
    };
  };
  callback_query?: {
    id: string;
    message?: { chat: { id: number } };
    data?: string;
  };
}

export async function POST(request: Request): Promise<Response> {
  try {
    const secretHeader = request.headers.get("x-telegram-bot-api-secret-token");
    const expectedSecret = process.env.TELEGRAM_WEBHOOK_SECRET;

    if (!expectedSecret || secretHeader !== expectedSecret) {
      console.error("[Webhook] Invalid secret token");
      return Response.json({ ok: false }, { status: 403 });
    }

    const update: TelegramUpdate = await request.json();

    if (update.callback_query) {
      const cq = update.callback_query;
      const chatId = cq.message?.chat?.id;
      if (!chatId || !cq.data) return Response.json({ ok: true });

      try {
        await handleCallbackQuery(chatId, cq.id, cq.data);
      } catch (error) {
        console.error("[Webhook] Callback query error:", error);
      }

      return Response.json({ ok: true });
    }

    if (update.message) {
      const msg = update.message;
      const chatId = msg.chat.id;

      if (msg.text === "/start") {
        try {
          await handleStart(chatId);
        } catch (error) {
          console.error("[Webhook] /start error:", error);
        }
        return Response.json({ ok: true });
      }

      if (msg.document) {
        try {
          await handleDocument(chatId, msg.document);
        } catch (error) {
          console.error("[Webhook] Document error:", error);
        }
        return Response.json({ ok: true });
      }

      if (msg.text) {
        try {
          await handleMessage(chatId, msg);
        } catch (error) {
          console.error("[Webhook] Message error:", error);
        }
        return Response.json({ ok: true });
      }
    }

    return Response.json({ ok: true });
  } catch (error) {
    console.error("[Webhook] Unexpected error:", error);
    return Response.json({ ok: true });
  }
}
