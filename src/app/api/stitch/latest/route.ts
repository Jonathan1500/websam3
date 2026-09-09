export const maxDuration = 30;
import { NextResponse } from "next/server";
import { persistDesignImage } from "@/services/design-storage";

export const runtime = "nodejs";
// Timeout de 30s para Stitch API - ajustable si el diseño tarda más de 30s en generarse
export const maxDuration = 30;

// Devuelve los diseños NUEVOS de un proyecto (los que no estén en knownIds).
// Es rápido (solo lectura), pensado para sondear cada pocos segundos mientras
// Timeout de 30s para Stitch API - ajustable si el diseño tarda más de 30s en generarse
// Stitch termina de generar en segundo plano.
export async function GET(request: Request) {
  let stitchClient: { close: () => Promise<void> } | null = null;

  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId") ?? "";
    const jobToken = searchParams.get("jobToken") ?? projectId;
    const knownIds = new Set(
      (searchParams.get("knownIds") ?? "").split(",").filter(Boolean)
    );

    if (!/^[A-Za-z0-9-]+$/.test(projectId)) {
      return NextResponse.json(
        { error: "Proyecto inválido." },
        { status: 400 }
      );
    }

    if (!process.env.STITCH_API_KEY) {
      return NextResponse.json(
        { error: "STITCH_API_KEY no configurada." },
        { status: 500 }
      );
    }

    const { stitch } = await import("@google/stitch-sdk");
    stitchClient = stitch as unknown as { close: () => Promise<void> };

    const project = stitch.project(projectId);
    const screens = await project.screens();
    const fresh = screens.filter((s) => !knownIds.has(s.id));

    const designs = [];
    for (const screen of fresh) {
      try {
        // Reintentar getImage hasta 2 veces por si la imagen aún se está procesando
        let imageUrl: string | null = null;
        for (let attempt = 0; attempt < 3; attempt++) {
          try {
            imageUrl = await screen.getImage();
            if (imageUrl) break;
          } catch {
            await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
          }
        }
        if (!imageUrl) throw new Error("getImage empty");
        // Guardar copia permanente; si falla, usar la URL de Stitch.
        const storedUrl =
          (await persistDesignImage(imageUrl, jobToken, screen.id)) || imageUrl;
        designs.push({
          id: screen.id,
          label: "Diseño Home — Moderno y Profesional",
          desktopUrl: storedUrl,
          mobileUrl: storedUrl,
        });
      } catch (e) {
        console.error("[Stitch API latest] getImage falló:", e);
      }
    }

    return NextResponse.json({ designs });
  } catch (error) {
    console.error("[Stitch API latest] Error:", error);
    return NextResponse.json({ designs: [] }, { status: 200 });
  } finally {
    try {
      await stitchClient?.close();
    } catch {
      // Cierre best-effort
    }
  }
}
