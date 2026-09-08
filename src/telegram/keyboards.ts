export function mainMenu(): {
  inline_keyboard: { text: string; callback_data: string }[][];
} {
  return {
    inline_keyboard: [
      [{ text: "💻 Solicitar cotización", callback_data: "quote_request" }],
      [{ text: "🧩 Ver servicios", callback_data: "view_services" }],
      [{ text: "🤖 Soluciones con IA", callback_data: "ai_solutions" }],
      [{ text: "🛠 Soporte", callback_data: "support" }],
      [{ text: "👨‍💻 Hablar con desarrollador", callback_data: "talk_human" }],
    ],
  };
}

export function serviceSelection(): {
  inline_keyboard: { text: string; callback_data: string }[][];
} {
  return {
    inline_keyboard: [
      [{ text: "🌐 WordPress / WooCommerce", callback_data: "svc_wordpress" }],
      [{ text: "🔧 Laravel", callback_data: "svc_laravel" }],
      [{ text: "⚡ Next.js / React", callback_data: "svc_nextjs" }],
      [{ text: "🤖 IA / Machine Learning", callback_data: "svc_ai" }],
      [{ text: "⚙️ Automatización", callback_data: "svc_automation" }],
      [
        { text: "📦 Full Stack / API", callback_data: "svc_fullstack" },
      ],
      [{ text: "🔄 Mantenimiento", callback_data: "svc_maintenance" }],
      [{ text: "🔙 Volver", callback_data: "back_main" }],
    ],
  };
}

export function budgetSelection(): {
  inline_keyboard: { text: string; callback_data: string }[][];
} {
  return {
    inline_keyboard: [
      [{ text: "💰 Menos de $500", callback_data: "budget_under_500" }],
      [{ text: "💰 $500 - $1,500", callback_data: "budget_500_1500" }],
      [{ text: "💰 $1,500 - $5,000", callback_data: "budget_1500_5000" }],
      [{ text: "💰 $5,000 - $15,000", callback_data: "budget_5000_15000" }],
      [{ text: "💰 Más de $15,000", callback_data: "budget_over_15000" }],
      [{ text: "🤷 No estoy seguro", callback_data: "budget_unknown" }],
      [{ text: "🔙 Volver", callback_data: "back_main" }],
    ],
  };
}

export function confirmSelection(): {
  inline_keyboard: { text: string; callback_data: string }[][];
} {
  return {
    inline_keyboard: [
      [
        { text: "✅ Sí, correcto", callback_data: "confirm_yes" },
        { text: "❌ No, corregir", callback_data: "confirm_no" },
      ],
    ],
  };
}

export function backToMain(): {
  inline_keyboard: { text: string; callback_data: string }[][];
} {
  return {
    inline_keyboard: [
      [{ text: "🔙 Volver al menú principal", callback_data: "back_main" }],
    ],
  };
}
