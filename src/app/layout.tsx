import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Full Stack Developer + AI Solutions",
    template: "%s | Full Stack Developer + AI Solutions",
  },
  description:
    "Full Stack Developer specializing in WordPress, Laravel, Next.js, automation and artificial intelligence. Custom software development, enterprise systems, and AI-powered solutions.",
  keywords: [
    "desarrollo WordPress",
    "desarrollador WordPress",
    "desarrollo plugins WordPress",
    "desarrollo Laravel",
    "desarrollo Next.js",
    "desarrollador Full Stack",
    "desarrollo web",
    "automatización",
    "inteligencia artificial",
    "chatbot Telegram",
    "soluciones empresariales",
  ],
  authors: [{ name: "Full Stack Developer" }],
  creator: "Full Stack Developer",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Full Stack Developer + AI Solutions",
    title: "Full Stack Developer + AI Solutions",
    description:
      "Custom software development, enterprise systems, and AI-powered solutions.",
  },
  twitter: {
    card: "summary_large_image",
    title: "Full Stack Developer + AI Solutions",
    description:
      "Custom software development, enterprise systems, and AI-powered solutions.",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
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
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "ProfessionalService",
              name: "Full Stack Developer + AI Solutions",
              description:
                "Full Stack Developer specializing in WordPress, Laravel, Next.js, automation and artificial intelligence.",
              url: process.env.NEXT_PUBLIC_APP_URL,
              serviceType: [
                "Web Development",
                "Software Development",
                "WordPress Development",
                "Laravel Development",
                "Next.js Development",
                "AI Integration",
                "Process Automation",
              ],
            }),
          }}
        />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
