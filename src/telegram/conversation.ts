import { createServiceClient } from "@/lib/supabase/server";
import { sendMessage } from "@/telegram/bot";
import { mainMenu, budgetSelection, serviceSelection, confirmSelection } from "@/telegram/keyboards";

type ConversationState =
  | "initial"
  | "collecting_info"
  | "collecting_features"
  | "collecting_budget"
  | "ready_for_analysis"
  | "analysis_complete";

interface SessionContext {
  service?: string;
  service_label?: string;
  description?: string;
  features?: string[];
  budget?: string;
  budget_label?: string;
  name?: string;
  company?: string;
  email?: string;
  technology?: string;
  deadline?: string;
  collected_fields?: string[];
}

export async function getOrCreateSession(chatId: number) {
  const supabase = await createServiceClient();

  const { data: existing } = await supabase
    .from("bot_sessions")
    .select("*")
    .eq("telegram_chat_id", String(chatId))
    .single();

  if (existing) {
    return existing;
  }

  const { data: created, error } = await supabase
    .from("bot_sessions")
    .insert({
      telegram_chat_id: String(chatId),
      state: "initial",
      context: {},
      last_message_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (error) {
    throw new Error(`Failed to create session: ${error.message}`);
  }

  return created;
}

export async function updateSession(
  chatId: number,
  state: ConversationState,
  context: Partial<SessionContext>
) {
  const supabase = await createServiceClient();

  const { data: current } = await supabase
    .from("bot_sessions")
    .select("context")
    .eq("telegram_chat_id", String(chatId))
    .single();

  const mergedContext = { ...(current?.context ?? {}), ...context };

  await supabase
    .from("bot_sessions")
    .update({
      state,
      context: mergedContext,
      last_message_at: new Date().toISOString(),
    })
    .eq("telegram_chat_id", String(chatId));
}

export async function processConversation(
  chatId: number,
  text: string
): Promise<boolean> {
  const session = await getOrCreateSession(chatId);
  const state = session.state as ConversationState;
  const ctx = (session.context ?? {}) as SessionContext;

  switch (state) {
    case "initial":
      return await handleInitialState(chatId, text);

    case "collecting_info":
      return await handleCollectingInfo(chatId, text, ctx);

    case "collecting_features":
      return await handleCollectingFeatures(chatId, text, ctx);

    case "collecting_budget":
      return await handleCollectingBudget(chatId, text, ctx);

    case "ready_for_analysis":
      return await handleReadyForAnalysis(chatId, text, ctx);

    default:
      return false;
  }
}

async function handleInitialState(chatId: number, text: string): Promise<boolean> {
  const lower = text.toLowerCase();

  const intentMap: Record<string, () => Promise<boolean>> = {
    cotizacion: () => startQuoteFlow(chatId),
    cotizar: () => startQuoteFlow(chatId),
    presupuesto: () => startQuoteFlow(chatId),
    precio: () => startQuoteFlow(chatId),
    servicios: async () => {
      await sendMessage(
        chatId,
        "🧩 Estos son nuestros servicios principales:\n\n" +
          "🌐 <b>WordPress / WooCommerce</b> — Sitios y tiendas\n" +
          "🔧 <b>Laravel</b> — APIs y sistemas empresariales\n" +
          "⚡ <b>Next.js / React</b> — Apps modernas y rápidas\n" +
          "🤖 <b>IA / Machine Learning</b> — Soluciones inteligentes\n" +
          "⚙️ <b>Automatización</b> — Procesos y flujos de trabajo\n" +
          "📦 <b>Full Stack / APIs</b> — Desarrollo completo\n" +
          "🔄 <b>Mantenimiento</b> — Soporte continuo\n\n" +
          "¿Te interesa alguno? Puedo ayudarte con una cotización 💻",
        { reply_markup: serviceSelection() }
      );
      return true;
    },
    ia: async () => {
      await sendMessage(
        chatId,
        "🤖 <b>Soluciones con Inteligencia Artificial</b>\n\n" +
          "Ofrecemos:\n\n" +
          "• Chatbots y asistentes virtuales\n" +
          "• Análisis de datos y predicciones\n" +
          "• Procesamiento de lenguaje natural\n" +
          "• Automatización inteligente\n" +
          "• Integración con modelos de IA\n\n" +
          "¿Qué tipo de solución IA necesitas? Cuéntame sobre tu proyecto.",
        { reply_markup: serviceSelection() }
      );
      return true;
    },
    soporte: async () => {
      await sendMessage(
        chatId,
        "🛠 <b>Soporte Técnico</b>\n\n" +
          "Puedo ayudarte con:\n\n" +
          "• Mantenimiento de sitios web\n" +
          "• Resolución de bugs\n" +
          "• Actualizaciones de seguridad\n" +
          "• Optimización de rendimiento\n\n" +
          "¿Cuál es tu necesidad? Describe el problema y te guío.",
        { reply_markup: serviceSelection() }
      );
      return true;
    },
    desarrollador: async () => {
      await sendMessage(
        chatId,
        "👨‍💻 <b>Hablar con desarrollador</b>\n\n" +
          "Un miembro de nuestro equipo te atenderá pronto.\n\n" +
          "Mientras tanto, cuéntame brevemente sobre tu proyecto para poder preparar la reunión.",
        { reply_markup: serviceSelection() }
      );
      return true;
    },
  };

  for (const [keyword, handler] of Object.entries(intentMap)) {
    if (lower.includes(keyword)) {
      return await handler();
    }
  }

  if (lower.includes("hola") || lower.includes("buenos") || lower.includes("buenas") || lower.includes("hi") || lower.includes("hello")) {
    await sendMessage(
      chatId,
      "¡Hola! 👋 Bienvenido.\n\n" +
        "¿En qué puedo ayudarte hoy?\n\n" +
        "Elige una opción del menú o cuéntame sobre tu proyecto.",
      { reply_markup: mainMenu() }
    );
    return true;
  }

  await sendMessage(
    chatId,
    "No estoy seguro de entender. ¿Podrías decirme qué necesitas?\n\n" +
      "Puedes escribir algo como:\n" +
      '• "Necesito una cotización"\n' +
      '• "Quiero ver servicios"\n' +
      '• "Soluciones con IA"\n' +
      "O simplemente usa el menú 👇",
    { reply_markup: mainMenu() }
  );
  return true;
}

async function startQuoteFlow(chatId: number): Promise<boolean> {
  await updateSession(chatId, "collecting_info", {
    collected_fields: [],
  });

  await sendMessage(
    chatId,
    "💻 <b>Solicitud de Cotización</b>\n\n" +
      "Genial, empecemos con lo básico.\n\n" +
      "¿En qué tipo de proyecto necesitas ayuda?\n\n" +
      "Ejemplos: sitio web, tienda online, sistema de gestión, app móvil, chatbot, etc.",
    { reply_markup: serviceSelection() }
  );
  return true;
}

async function handleCollectingInfo(
  chatId: number,
  text: string,
  ctx: SessionContext
): Promise<boolean> {
  const collected = ctx.collected_fields ?? [];

  if (!ctx.service) {
    const serviceMap: Record<string, { value: string; label: string }> = {
      wordpress: { value: "wordpress", label: "WordPress / WooCommerce" },
      woocommerce: { value: "wordpress", label: "WordPress / WooCommerce" },
      laravel: { value: "laravel", label: "Laravel" },
      nextjs: { value: "nextjs", label: "Next.js / React" },
      react: { value: "nextjs", label: "Next.js / React" },
      ia: { value: "ai", label: "IA / Machine Learning" },
      inteligencia: { value: "ai", label: "IA / Machine Learning" },
      automatizacion: { value: "automation", label: "Automatización" },
      automatizar: { value: "automation", label: "Automatización" },
      fullstack: { value: "fullstack", label: "Full Stack / API" },
      api: { value: "fullstack", label: "Full Stack / API" },
      mantenimiento: { value: "maintenance", label: "Mantenimiento" },
      soporte: { value: "maintenance", label: "Mantenimiento" },
    };

    const lower = text.toLowerCase();
    let matched = false;
    let matchedLabel = text;

    for (const [keyword, val] of Object.entries(serviceMap)) {
      if (lower.includes(keyword)) {
        await updateSession(chatId, "collecting_info", {
          service: val.value,
          service_label: val.label,
          collected_fields: [...collected, "service"],
        });
        matched = true;
        matchedLabel = val.label;
        break;
      }
    }

    if (!matched) {
      await updateSession(chatId, "collecting_info", {
        service: text,
        service_label: text,
        collected_fields: [...collected, "service"],
      });
    }

    await sendMessage(chatId, `✅ Servicio: <b>${matchedLabel}</b>\n\n¿Puedes describir brevemente qué necesitas?\n\nEjemplo: "Necesito una tienda online con pasarela de pagos y gestión de inventario."`);
    return true;
  }

  if (!ctx.description) {
    await updateSession(chatId, "collecting_features", {
      description: text,
      collected_fields: [...collected, "description"],
    });

    await sendMessage(
      chatId,
      "✅ <b>Descripción recibida</b>\n\n" +
        `📝 ${text}\n\n` +
        "¿Tienes funcionalidades específicas en mente?\n\n" +
        "Puedes listarlas separadas por comas, o escribe 'continuar' si no tienes más detalles.",
      { reply_markup: confirmSelection() }
    );
    return true;
  }

  return false;
}

async function handleCollectingFeatures(
  chatId: number,
  text: string,
  ctx: SessionContext
): Promise<boolean> {
  const lower = text.toLowerCase();
  if (lower === "continuar" || lower === "siguiente" || lower === "skip") {
    await updateSession(chatId, "collecting_budget", {
      features: [],
      collected_fields: [...(ctx.collected_fields ?? []), "features"],
    });
  } else {
    const features = text.split(",").map((f) => f.trim()).filter(Boolean);
    await updateSession(chatId, "collecting_budget", {
      features,
      collected_fields: [...(ctx.collected_fields ?? []), "features"],
    });
  }

  await sendMessage(
    chatId,
    "💰 <b>¿Cuál es tu presupuesto estimado?</b>\n\n" +
      "Esto nos ayuda a proponer la mejor solución dentro de tus posibilidades.",
    { reply_markup: budgetSelection() }
  );
  return true;
}

async function handleCollectingBudget(
  chatId: number,
  text: string,
  ctx: SessionContext
): Promise<boolean> {
  const budgetMap: Record<string, { value: string; label: string }> = {
    budget_under_500: { value: "under_500", label: "Menos de $500" },
    budget_500_1500: { value: "500_1500", label: "$500 - $1,500" },
    budget_1500_5000: { value: "1500_5000", label: "$1,500 - $5,000" },
    budget_5000_15000: { value: "5000_15000", label: "$5,000 - $15,000" },
    budget_over_15000: { value: "over_15000", label: "Más de $15,000" },
    budget_unknown: { value: "unknown", label: "No estoy seguro" },
  };

  const lower = text.toLowerCase();
  let matched = false;

  for (const [keyword, val] of Object.entries(budgetMap)) {
    if (lower.includes(keyword) || lower.includes(val.value)) {
      await updateSession(chatId, "ready_for_analysis", {
        budget: val.value,
        budget_label: val.label,
        collected_fields: [...(ctx.collected_fields ?? []), "budget"],
      });
      matched = true;
      break;
    }
  }

  if (!matched) {
    await updateSession(chatId, "ready_for_analysis", {
      budget: text,
      budget_label: text,
      collected_fields: [...(ctx.collected_fields ?? []), "budget"],
    });
  }

  const summary = buildSummary(ctx, matched ? budgetMap[lower]?.label : text);

  await sendMessage(
    chatId,
    summary + "\n\n¿Los datos son correctos?",
    { reply_markup: confirmSelection() }
  );
  return true;
}

async function handleReadyForAnalysis(
  chatId: number,
  text: string,
  ctx: SessionContext
): Promise<boolean> {
  const lower = text.toLowerCase();

  if (lower.includes("confirm_yes") || lower.includes("sí") || lower.includes("si") || lower.includes("correcto")) {
    await updateSession(chatId, "analysis_complete", {
      ...ctx,
    });

    await sendMessage(
      chatId,
      "✅ <b>¡Gracias por la información!</b>\n\n" +
        "Estamos analizando tu proyecto. Un desarrollador revisará los detalles y te contactará pronto con una propuesta.\n\n" +
        "Mientras tanto, si necesitas enviar archivos (mockups, documentos, referencias), puedes adjuntarlos aquí.",
      { reply_markup: mainMenu() }
    );
    return true;
  }

  if (lower.includes("confirm_no") || lower.includes("no") || lower.includes("corregir")) {
    await updateSession(chatId, "initial", {
      service: undefined,
      service_label: undefined,
      description: undefined,
      features: undefined,
      budget: undefined,
      budget_label: undefined,
      collected_fields: [],
    });

    await sendMessage(
      chatId,
      "🔄 <b>Vamos a empezar de nuevo.</b>\n\n¿Qué tipo de proyecto necesitas?",
      { reply_markup: serviceSelection() }
    );
    return true;
  }

  return false;
}

function buildSummary(ctx: SessionContext, budgetLabel: string): string {
  const parts = [
    "📋 <b>Resumen de tu solicitud:</b>",
    "",
    `🌐 <b>Servicio:</b> ${ctx.service_label ?? ctx.service ?? "No especificado"}`,
    `📝 <b>Descripción:</b> ${ctx.description ?? "No especificada"}`,
  ];

  if (ctx.features && ctx.features.length > 0) {
    parts.push(`⚙️ <b>Funcionalidades:</b> ${ctx.features.join(", ")}`);
  }

  parts.push(`💰 <b>Presupuesto:</b> ${budgetLabel ?? ctx.budget_label ?? "No especificado"}`);

  return parts.join("\n");
}
