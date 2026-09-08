import { sendMessage, answerCallbackQuery } from "@/telegram/bot";
import { mainMenu, serviceSelection } from "@/telegram/keyboards";
import { processConversation, updateSession } from "@/telegram/conversation";
import {
  downloadTelegramFile,
  uploadToSupabase,
  validateFileType,
  validateFileSize,
} from "@/services/telegram-storage";
import { createServiceClient } from "@/lib/supabase/server";

export async function handleStart(chatId: number): Promise<void> {
  await sendMessage(
    chatId,
    "👋 <b>¡Bienvenido!</b>\n\n" +
      "Soy tu asistente de desarrollo. Puedo ayudarte a:\n\n" +
      "• Solicitar una cotización para tu proyecto\n" +
      "• Conocer nuestros servicios\n" +
      "• Explorar soluciones con Inteligencia Artificial\n" +
      "• Obtener soporte técnico\n" +
      "• Hablar directamente con un desarrollador\n\n" +
      "¿Cómo puedo ayudarte hoy?",
    { reply_markup: mainMenu() }
  );
}

export async function handleMessage(
  chatId: number,
  message: { text?: string; from?: { first_name?: string } }
): Promise<void> {
  const text = message.text;
  if (!text) return;

  const supabase = await createServiceClient();

  let conversationId: string | null = null;

  const { data: existingConvo } = await supabase
    .from("conversations")
    .select("id")
    .eq("telegram_chat_id", String(chatId))
    .eq("channel", "telegram")
    .eq("status", "active")
    .single();

  if (existingConvo?.id) {
    conversationId = existingConvo.id;
  } else {
    const { data: newConvo } = await supabase
      .from("conversations")
      .insert({
        channel: "telegram",
        telegram_chat_id: String(chatId),
        status: "active",
      })
      .select("id")
      .single();
    conversationId = newConvo?.id ?? null;
  }

  if (conversationId) {
    await supabase.from("messages").insert({
      conversation_id: conversationId,
      role: "user",
      content: text,
    });
  }

  await supabase
    .from("bot_sessions")
    .update({ last_message_at: new Date().toISOString() })
    .eq("telegram_chat_id", String(chatId));

  const handled = await processConversation(chatId, text);

  if (handled && conversationId) {
    await supabase.from("messages").insert({
      conversation_id: conversationId,
      role: "assistant",
      content: "[Bot response sent]",
    });
  }
}

export async function handleCallbackQuery(
  chatId: number,
  callbackQueryId: string,
  data: string
): Promise<void> {
  await answerCallbackQuery(callbackQueryId);

  const actionMap: Record<string, () => Promise<void>> = {
    back_main: async () => {
      await updateSession(chatId, "initial", {});
      await sendMessage(
        chatId,
        "¿En qué puedo ayudarte?",
        { reply_markup: mainMenu() }
      );
    },
    view_services: async () => {
      await sendMessage(
        chatId,
        "🧩 <b>Nuestros Servicios</b>\n\nSelecciona uno para más información:",
        { reply_markup: serviceSelection() }
      );
    },
    quote_request: async () => {
      await sendMessage(
        chatId,
        "💻 <b>Solicitar Cotización</b>\n\n" +
          "¿Qué tipo de proyecto necesitas?\n\n" +
          "Elige una categoría o descríbelo con tus propias palabras:",
        { reply_markup: serviceSelection() }
      );
    },
    ai_solutions: async () => {
      await sendMessage(
        chatId,
        "🤖 <b>Soluciones con IA</b>\n\n" +
          "Ofrecemos:\n\n" +
          "• Chatbots y asistentes virtuales\n" +
          "• Análisis de datos y predicciones\n" +
          "• Automatización inteligente\n" +
          "• Integración con modelos de IA\n\n" +
          "¿Qué tipo de solución necesitas?",
        { reply_markup: serviceSelection() }
      );
    },
    support: async () => {
      await sendMessage(
        chatId,
        "🛠 <b>Soporte Técnico</b>\n\nDescribe tu problema o necesidad y te ayudaremos.",
        { reply_markup: mainMenu() }
      );
    },
    talk_human: async () => {
      await sendMessage(
        chatId,
        "👨‍💻 <b>Hablar con desarrollador</b>\n\n" +
          "Un miembro de nuestro equipo te contactará pronto.\n\n" +
          "Déjanos un mensaje con los detalles de tu proyecto para agilizar la atención.",
        { reply_markup: mainMenu() }
      );
    },
    svc_wordpress: async () => {
      await handleServiceSelection(chatId, "wordpress", "WordPress / WooCommerce");
    },
    svc_laravel: async () => {
      await handleServiceSelection(chatId, "laravel", "Laravel");
    },
    svc_nextjs: async () => {
      await handleServiceSelection(chatId, "nextjs", "Next.js / React");
    },
    svc_ai: async () => {
      await handleServiceSelection(chatId, "ai", "IA / Machine Learning");
    },
    svc_automation: async () => {
      await handleServiceSelection(chatId, "automation", "Automatización");
    },
    svc_fullstack: async () => {
      await handleServiceSelection(chatId, "fullstack", "Full Stack / API");
    },
    svc_maintenance: async () => {
      await handleServiceSelection(chatId, "maintenance", "Mantenimiento");
    },
  };

  const handler = actionMap[data];
  if (handler) {
    await handler();
    return;
  }

  const budgetKeys = [
    "budget_under_500",
    "budget_500_1500",
    "budget_1500_5000",
    "budget_5000_15000",
    "budget_over_15000",
    "budget_unknown",
  ];

  if (budgetKeys.includes(data)) {
    await processConversation(chatId, data);
    return;
  }

  if (data === "confirm_yes" || data === "confirm_no") {
    await processConversation(chatId, data);
    return;
  }
}

async function handleServiceSelection(
  chatId: number,
  service: string,
  label: string
): Promise<void> {
  await updateSession(chatId, "collecting_info", {
    service,
    service_label: label,
    collected_fields: ["service"],
  });

  await sendMessage(
    chatId,
    `✅ Servicio seleccionado: <b>${label}</b>\n\n` +
      "¿Puedes describir brevemente qué necesitas?\n\n" +
      "Ejemplo: \"Necesito una tienda online con pasarela de pagos y gestión de inventario.\""
  );
}

export async function handleDocument(
  chatId: number,
  document: {
    file_id: string;
    file_name?: string;
    mime_type?: string;
    file_size?: number;
  }
): Promise<void> {
  const mimeType = document.mime_type ?? "";
  const fileSize = document.file_size ?? 0;
  const fileName = document.file_name ?? "document";

  if (!validateFileType(mimeType)) {
    await sendMessage(
      chatId,
      "❌ <b>Tipo de archivo no permitido.</b>\n\n" +
        "Puedes enviar: imágenes (JPG, PNG, GIF, WebP), PDFs, documentos Word/Excel, o texto plano.\n\n" +
        "¿Necesitas ayuda con algo más?",
      { reply_markup: mainMenu() }
    );
    return;
  }

  if (!validateFileSize(fileSize)) {
    await sendMessage(
      chatId,
      "❌ <b>El archivo excede el límite de 20MB.</b>\n\n" +
        "Por favor, envía un archivo más pequeño.",
      { reply_markup: mainMenu() }
    );
    return;
  }

  try {
    await sendMessage(chatId, "⏳ Recibiendo archivo...");

    const buffer = await downloadTelegramFile(document.file_id);
    const storagePath = await uploadToSupabase(buffer, fileName, "client-files", mimeType);

    const supabase = await createServiceClient();

    let conversationId: string | null = null;
    const { data: convo } = await supabase
      .from("conversations")
      .select("id")
      .eq("telegram_chat_id", String(chatId))
      .eq("channel", "telegram")
      .eq("status", "active")
      .single();
    if (convo) conversationId = convo.id;

    let leadId: string | null = null;
    const { data: session } = await supabase
      .from("bot_sessions")
      .select("lead_id")
      .eq("telegram_chat_id", String(chatId))
      .single();
    if (session?.lead_id) leadId = session.lead_id;

    await supabase.from("attachments").insert({
      lead_id: leadId,
      conversation_id: conversationId,
      filename: storagePath,
      original_name: fileName,
      mime_type: mimeType,
      size: fileSize,
      storage_path: storagePath,
    });

    await sendMessage(
      chatId,
      `✅ <b>Archivo recibido correctamente</b>\n\n` +
        `📄 ${fileName}\n` +
        `📐 ${(fileSize / 1024).toFixed(1)} KB\n\n` +
        "Ha sido guardado y será revisado junto con tu solicitud.",
      { reply_markup: mainMenu() }
    );
  } catch (error) {
    console.error("[Telegram] Document handling error:", error);
    await sendMessage(
      chatId,
      "❌ <b>Error al procesar el archivo.</b>\n\nPor favor, intenta de nuevo.",
      { reply_markup: mainMenu() }
    );
  }
}
