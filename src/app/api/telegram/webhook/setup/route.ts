import { type NextRequest } from "next/server";
import { setWebhook, getWebhookInfo } from "@/telegram/bot";
import { safeEqual } from "@/lib/admin-auth";

function isAuthorized(request: NextRequest): boolean {
  const authHeader = request.headers.get("authorization");
  const adminKey = process.env.TELEGRAM_WEBHOOK_SECRET;

  if (!adminKey || !authHeader) return false;
  return safeEqual(authHeader, `Bearer ${adminKey}`);
}

export async function POST(request: NextRequest): Promise<Response> {
  if (!isAuthorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const appUrl = process.env.NEXT_PUBLIC_APP_URL;
    if (!appUrl) {
      return Response.json({ error: "NEXT_PUBLIC_APP_URL not set" }, { status: 500 });
    }

    const webhookSecret = process.env.TELEGRAM_WEBHOOK_SECRET;
    if (!webhookSecret) {
      return Response.json({ error: "TELEGRAM_WEBHOOK_SECRET not set" }, { status: 500 });
    }

    const webhookUrl = `${appUrl}/api/telegram/webhook`;
    const result = await setWebhook(webhookUrl, webhookSecret);

    const info = await getWebhookInfo();

    return Response.json({
      ok: true,
      webhook_set: result,
      webhook_url: webhookUrl,
      current_info: {
        url: info.url,
        pending_updates: info.pending_update_count,
        last_error: info.last_error_message ?? null,
      },
    });
  } catch (error) {
    console.error("[Webhook Setup] Error:", error);
    return Response.json(
      { error: "Failed to set webhook" },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest): Promise<Response> {
  if (!isAuthorized(request)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const info = await getWebhookInfo();

    return Response.json({
      url: info.url,
      has_custom_certificate: info.has_custom_certificate,
      pending_update_count: info.pending_update_count,
      last_error_date: info.last_error_date
        ? new Date(info.last_error_date * 1000).toISOString()
        : null,
      last_error_message: info.last_error_message ?? null,
    });
  } catch (error) {
    console.error("[Webhook Info] Error:", error);
    return Response.json(
      { error: "Failed to get webhook info" },
      { status: 500 }
    );
  }
}
