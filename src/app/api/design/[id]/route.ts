import { NextResponse } from "next/server";
import { getDesign } from "@/services/design-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    if (!id || !/^[a-z0-9]{8}$/.test(id)) {
      return NextResponse.json(
        { error: "ID de diseño inválido." },
        { status: 400 }
      );
    }

    const design = await getDesign(id);

    if (!design) {
      return NextResponse.json(
        { error: "Diseño no encontrado." },
        { status: 404 }
      );
    }

    return NextResponse.json({
      id: design.id,
      previewUrl: design.preview_url,
      designUrl: design.design_url,
      colors: design.colors,
      service: design.service,
      style: design.style,
      status: design.status,
      createdAt: design.created_at,
    });
  } catch (error) {
    console.error("[Design API] Error:", error);
    return NextResponse.json(
      { error: "Error al obtener el diseño." },
      { status: 500 }
    );
  }
}
