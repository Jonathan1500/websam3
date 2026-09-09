import type { Metadata } from "next";

export const siteUrl =
  process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

interface PageMetadataOptions {
  /** Título corto sin la marca (el template "%s | SamDevGT" la agrega). */
  title: string;
  description: string;
  /** Ruta canónica, ej. "/knowledge/wordpress". */
  path: string;
  /** Palabras clave específicas de la página (opcional). */
  keywords?: string[];
}

/**
 * Genera metadata consistente para páginas públicas:
 * title + description + canonical + Open Graph.
 * Twitter Card se hereda del layout raíz (summary_large_image).
 */
export function pageMetadata({
  title,
  description,
  path,
  keywords,
}: PageMetadataOptions): Metadata {
  const url = `${siteUrl}${path}`;
  return {
    title,
    description,
    keywords,
    alternates: { canonical: url },
    openGraph: {
      title: `${title} | SamDevGT`,
      description,
      url,
    },
  };
}
