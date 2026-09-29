export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "SamDevGT",
  description:
    "Desarrollador Web Full Stack en Guatemala — WordPress, Laravel, Next.js, WooCommerce, Inteligencia Artificial y Automatización",
  url: process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app",
  email: process.env.ADMIN_EMAIL || "js1mottaster@gmail.com",
  telegram: {
    botUsername: process.env.TELEGRAM_BOT_USERNAME || "SamDevGt_Bot",
    url: `https://t.me/${process.env.TELEGRAM_BOT_USERNAME || "SamDevGt_Bot"}`,
  },
  social: {
    // Solo perfiles reales y verificables. No agregar URLs inventadas.
    github: "https://github.com/Jonathan1500",
    linkedin: "https://www.linkedin.com/in/jonathan-motta-72283823",
  },
  branding: {
    tagline: "Desarrollador Web Full Stack + Soluciones con IA",
    badge: "FULL STACK • AI • AUTOMATION",
    heroTitle:
      "Desarrollo Full Stack impulsado por Inteligencia Artificial",
    heroDescription:
      "Desarrollo sitios web, aplicaciones empresariales, soluciones WordPress, sistemas Laravel y aplicaciones con inteligencia artificial a medida.",
  },
  pricing: {
    baseHourlyRate: Number(process.env.BASE_HOURLY_RATE) || 575,
    currency: "GTQ",
  },
} as const;
