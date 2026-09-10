import { Metadata } from "next";
import { notFound } from "next/navigation";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { getDesign } from "@/services/design-store";
import { DesignDetailClient } from "./design-detail-client";

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || "https://websam3.vercel.app";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const design = await getDesign(id);

  if (!design) {
    return { title: "Diseño no encontrado" };
  }

  const title = `Diseño generado | SamDevGT`;
  const description = `Diseño web generado para tu proyecto. Colores: ${
    design.colors
      ? Object.values(design.colors as Record<string, string>).join(", ")
      : "personalizados"
  }.`;

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      url: `${siteUrl}/diseno/${id}`,
      images: design.preview_url
        ? [{ url: design.preview_url, width: 1200, height: 630 }]
        : [],
      type: "website",
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: design.preview_url ? [design.preview_url] : [],
    },
  };
}

export default async function DesignDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const design = await getDesign(id);

  if (!design) {
    notFound();
  }

  return (
    <>
      <Navbar />
      <main className="min-h-screen pt-24 pb-16 px-4">
        <div className="mx-auto max-w-3xl">
          <DesignDetailClient
            designId={design.id}
            previewUrl={design.preview_url}
            designUrl={design.design_url}
            colors={design.colors}
            status={design.status}
            createdAt={design.created_at}
            stitchProjectId={design.stitch_project_id}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
