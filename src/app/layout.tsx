import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import { ChatWidget } from "@/components/shared/chat-widget";
import { Preloader } from "@/components/shared/preloader";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
};

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default:
      "SamDevGT | Desarrollador Full Stack en Guatemala — WordPress, Laravel e IA",
    template: "%s | SamDevGT",
  },
  description:
    "SamDevGT: desarrollador web Full Stack en Guatemala especializado en WordPress, Laravel, Next.js, WooCommerce, inteligencia artificial y automatización. Trabajo remoto disponible.",
  keywords: [
    "desarrollador web Guatemala",
    "desarrollo WordPress",
    "desarrollador WordPress",
    "desarrollo plugins WordPress",
    "desarrollo Laravel",
    "desarrollo Next.js",
    "desarrollador Full Stack",
    "desarrollo web Guatemala",
    "WooCommerce Guatemala",
    "automatización",
    "inteligencia artificial",
    "chatbot Telegram",
    "soluciones empresariales",
    "desarrollo de software Guatemala",
  ],
  authors: [{ name: "SamDevGT", url: siteUrl }],
  creator: "SamDevGT",
  publisher: "SamDevGT",
  category: "technology",
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
  manifest: "/site.webmanifest",
  openGraph: {
    type: "website",
    locale: "es_GT",
    url: siteUrl,
    siteName: "SamDevGT",
    title: "SamDevGT | Desarrollador Full Stack en Guatemala — WordPress, Laravel e IA",
    description:
      "Desarrollador web Full Stack en Guatemala: WordPress, Laravel, Next.js, WooCommerce, inteligencia artificial y automatización. Trabajo remoto disponible.",
    images: [
      {
        url: `${siteUrl}/og-image.png`,
        width: 1200,
        height: 630,
        alt: "SamDevGT — Desarrollador Web Full Stack en Guatemala",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "SamDevGT | Desarrollador Full Stack en Guatemala",
    description:
      "WordPress, Laravel, Next.js, WooCommerce, inteligencia artificial y automatización. Guatemala / remoto.",
    images: [`${siteUrl}/og-image.png`],
  },
  alternates: {
    canonical: siteUrl,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <head>
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify([
              {
                "@context": "https://schema.org",
                "@type": "Person",
                "@id": `${siteUrl}#person`,
                name: "SamDevGT",
                alternateName: "Jonathan Motta",
                url: siteUrl,
                image: `${siteUrl}/og-image.png`,
                jobTitle: "Desarrollador Web Full Stack",
                description:
                  "Desarrollador Web Full Stack en Guatemala especializado en WordPress, Laravel, Next.js, WooCommerce, inteligencia artificial y automatización de procesos.",
                sameAs: [
                  "https://github.com/Jonathan1500",
                  "https://www.linkedin.com/in/jonathan-motta-72283823",
                ],
                knowsAbout: [
                  "WordPress",
                  "WooCommerce",
                  "Laravel",
                  "FilamentPHP",
                  "PHP",
                  "JavaScript",
                  "jQuery",
                  "TypeScript",
                  "Next.js",
                  "React",
                  "Elementor",
                  "Artificial Intelligence",
                  "Large Language Models",
                  "RAG",
                  "APIs",
                  "Web Development",
                  "Web Automation",
                  "Process Automation",
                ],
                areaServed: {
                  "@type": "Country",
                  name: "Guatemala",
                },
              },
              {
                "@context": "https://schema.org",
                "@type": "ProfessionalService",
                "@id": `${siteUrl}#service`,
                name: "SamDevGT",
                url: siteUrl,
                image: `${siteUrl}/og-image.png`,
                description:
                  "Servicios de desarrollo web Full Stack, WordPress, Laravel, Next.js, WooCommerce, inteligencia artificial y automatización.",
                provider: {
                  "@type": "Person",
                  "@id": `${siteUrl}#person`,
                },
                serviceType: [
                  "Desarrollo WordPress",
                  "Desarrollo de Plugins WordPress",
                  "Desarrollo WooCommerce",
                  "Desarrollo Laravel",
                  "Desarrollo Full Stack",
                  "Desarrollo Next.js",
                  "Integración de Inteligencia Artificial",
                  "Automatización de Procesos",
                  "Integración de APIs",
                  "Sistemas Empresariales",
                ],
                areaServed: {
                  "@type": "Country",
                  name: "Guatemala",
                },
                hasOfferCatalog: {
                  "@type": "OfferCatalog",
                  name: "Servicios de Desarrollo Web",
                  itemListElement: [
                    {
                      "@type": "Offer",
                      itemOffered: {
                        "@type": "Service",
                        name: "Desarrollo WordPress",
                        description: "Desarrollo de sitios web, plugins y temas personalizados en WordPress.",
                      },
                    },
                    {
                      "@type": "Offer",
                      itemOffered: {
                        "@type": "Service",
                        name: "Desarrollo Laravel",
                        description: "Aplicaciones empresariales, APIs RESTful y dashboards con Laravel.",
                      },
                    },
                    {
                      "@type": "Offer",
                      itemOffered: {
                        "@type": "Service",
                        name: "Desarrollo Next.js",
                        description: "Aplicaciones web modernas con SSR, TypeScript y React.",
                      },
                    },
                    {
                      "@type": "Offer",
                      itemOffered: {
                        "@type": "Service",
                        name: "Integración de IA",
                        description: "Chatbots, LLMs, RAG y análisis de documentos con inteligencia artificial.",
                      },
                    },
                    {
                      "@type": "Offer",
                      itemOffered: {
                        "@type": "Service",
                        name: "Automatización",
                        description: "Automatización de procesos empresariales y flujos de trabajo.",
                      },
                    },
                  ],
                },
              },
              {
                "@context": "https://schema.org",
                "@type": "WebSite",
                "@id": `${siteUrl}#website`,
                name: "SamDevGT",
                url: siteUrl,
                description:
                  "Desarrollador Web Full Stack en Guatemala — WordPress, Laravel, Next.js, IA y Automatización.",
                publisher: {
                  "@type": "Person",
                  "@id": `${siteUrl}#person`,
                },
                inLanguage: "es",
                potentialAction: {
                  "@type": "SearchAction",
                  target: {
                    "@type": "EntryPoint",
                    urlTemplate: `${siteUrl}/servicios?q={search_term_string}`,
                  },
                  "query-input": "required name=search_term_string",
                },
              },
              {
                "@context": "https://schema.org",
                "@type": "Organization",
                name: "SamDevGT",
                url: siteUrl,
                logo: `${siteUrl}/images/logo-desktop.svg`,
                description:
                  "Servicios de desarrollo web Full Stack en Guatemala.",
                founder: {
                  "@type": "Person",
                  "@id": `${siteUrl}#person`,
                },
                sameAs: [
                  "https://github.com/Jonathan1500",
                  "https://www.linkedin.com/in/jonathan-motta-72283823",
                ],
                contactPoint: {
                  "@type": "ContactPoint",
                  contactType: "customer service",
                  availableLanguage: ["Spanish"],
                },
              },
            ]),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">
        <Preloader />
        {children}
        <ChatWidget />
      </body>
    </html>
  );
}
