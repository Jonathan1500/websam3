export const siteConfig = {
  name: process.env.NEXT_PUBLIC_SITE_NAME || "[YOUR BRAND]",
  description:
    "Full Stack Developer + AI Solutions — WordPress, Laravel, Next.js, Automation & Artificial Intelligence",
  url: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  email: process.env.ADMIN_EMAIL || "hello@yourbrand.dev",
  telegram: {
    botUsername: process.env.TELEGRAM_BOT_USERNAME || "yourbot",
    url: `https://t.me/${process.env.TELEGRAM_BOT_USERNAME || "yourbot"}`,
  },
  social: {
    github: "https://github.com/yourusername",
    linkedin: "https://linkedin.com/in/yourusername",
    twitter: "https://twitter.com/yourusername",
  },
  branding: {
    tagline: "Full Stack Developer + AI Solutions",
    badge: "FULL STACK • AI • AUTOMATION",
    heroTitle:
      "Desarrollo Full Stack impulsado por Inteligencia Artificial",
    heroDescription:
      "Desarrollo aplicaciones, sistemas empresariales, sitios web y automatizaciones a medida utilizando WordPress, Laravel, Next.js e Inteligencia Artificial.",
  },
  pricing: {
    baseHourlyRate: Number(process.env.BASE_HOURLY_RATE) || 75,
    currency: "USD",
  },
} as const;
