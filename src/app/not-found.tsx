import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

export const metadata: Metadata = {
  title: "Página no encontrada",
  description: "La página que buscas no existe o fue movida.",
  robots: {
    index: false,
    follow: true,
  },
};

export default function NotFound() {
  return (
    <>
      <Navbar />
      <main className="flex-1 flex items-center justify-center">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 text-center">
          <p className="text-6xl font-bold text-muted-foreground mb-4">404</p>
          <h1 className="text-3xl font-bold tracking-tight mb-4">
            Página no encontrada
          </h1>
          <p className="text-muted-foreground mb-8 max-w-md mx-auto">
            La página que buscas no existe o fue movida. Puedes explorar nuestros
            servicios o volver al inicio.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/"
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg bg-primary text-primary-foreground font-medium hover:bg-primary/90 transition-colors"
            >
              Volver al inicio
            </Link>
            <Link
              href="/servicios"
              className="inline-flex items-center justify-center px-6 py-3 rounded-lg border border-border font-medium hover:bg-secondary transition-colors"
            >
              Ver servicios
            </Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
