import type { Metadata } from "next";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { QuoteWizard } from "@/components/quotes/quote-wizard";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

export const metadata: Metadata = {
  title: "Solicitar Cotización",
  description:
    "Solicita una cotización para tu proyecto de desarrollo web, WordPress, Laravel, Next.js, automatización o inteligencia artificial.",
  alternates: {
    canonical: `${siteUrl}/cotizar`,
  },
  openGraph: {
    title: "Solicitar Cotización | SamDevGT",
    description: "Cuéntanos sobre tu proyecto y te prepararemos una propuesta.",
    url: `${siteUrl}/cotizar`,
  },
};

export default function QuotePage() {
  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-16 px-4">
        <div className="mx-auto max-w-3xl">
          <div className="text-center mb-10">
            <h1 className="text-4xl font-bold tracking-tight mb-3">
              Solicitar Cotización
            </h1>
            <p className="text-muted-foreground text-lg max-w-xl mx-auto">
              Cuéntanos sobre tu proyecto y te prepararemos una propuesta
              detallada con precios y tiempos.
            </p>
          </div>
          <QuoteWizard />
        </div>
      </main>
      <Footer />
    </>
  );
}
