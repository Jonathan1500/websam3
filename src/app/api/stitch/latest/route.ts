export const maxDuration = 60;
import { NextResponse } from "next/server";
import { persistDesignImage } from "@/services/design-storage";
import { saveDesign } from "@/services/design-store";

export const runtime = "nodejs";

// Devuelve los diseños NUEVOS de un proyecto (los que no estén en knownIds).
// Es rápido (solo lectura), pensado para sondear cada pocos segundos mientras
// Stitch termina de generar en segundo plano.
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId") ?? "";
    const jobToken = searchParams.get("jobToken") ?? projectId;
    const knownIds = new Set(
      (searchParams.get("knownIds") ?? "").split(",").filter(Boolean)
    );

    console.log(`[Stitch latest] Poll: projectId=${projectId}, knownIds=${[...knownIds].join(",") || "(none)"}`);

    if (!/^[A-Za-z0-9-]+$/.test(projectId)) {
      console.log("[Stitch latest] Invalid projectId format");
      return NextResponse.json(
        { error: "Proyecto inválido." },
        { status: 400 }
      );
    }

    if (!process.env.STITCH_API_KEY) {
      console.log("[Stitch latest] Missing STITCH_API_KEY");
      return NextResponse.json(
        { error: "STITCH_API_KEY no configurada." },
        { status: 500 }
      );
    }

    const { stitch } = await import("@google/stitch-sdk");

    const project = stitch.project(projectId);
    const screens = await project.screens();
    const fresh = screens.filter((s) => !knownIds.has(s.id));

    console.log(`[Stitch latest] Project ${projectId}: ${screens.length} total screens, ${fresh.length} new`);
    if (screens.length > 0) {
      console.log(`[Stitch latest] Screen IDs: ${screens.map(s => s.id).join(", ")}`);
    }

    const designs = [];
    const pendingScreens: string[] = [];
    let lastDesignId: string | null = null;
    for (const screen of fresh) {
      try {
        // Reintentar getImage hasta 5 veces por si la imagen aún se está
        // procesando (backoff 1s, 2s, 3s, 4s, 5s ≈ 15s extra por sondeo).
        let imageUrl: string | null = null;
        for (let attempt = 0; attempt < 5; attempt++) {
          try {
            imageUrl = await screen.getImage();
            if (imageUrl) break;
          } catch {
            await new Promise((r) => setTimeout(r, 1000 * (attempt + 1)));
          }
        }
        if (!imageUrl) {
          console.log(`[Stitch latest] Screen ${screen.id} getImage empty after retries`);
          pendingScreens.push(screen.id);
          continue;
        }
        // Guardar copia permanente; si falla, usar la URL de Stitch.
        const storedUrl =
          (await persistDesignImage(imageUrl, jobToken, screen.id)) || imageUrl;

        // Guardar metadata para ruta pública /diseno/[id]
        const designId = await saveDesign({
          stitchScreenId: screen.id,
          stitchProjectId: projectId,
          previewUrl: storedUrl,
          designUrl: imageUrl,
        });
        if (designId) lastDesignId = designId;

        designs.push({
          id: screen.id,
          label: "Diseño Home — Moderno y Profesional",
          desktopUrl: storedUrl,
          mobileUrl: storedUrl,
        });
        console.log(`[Stitch latest] Screen ${screen.id} ready`);
      } catch (e) {
        console.error("[Stitch API latest] getImage falló:", e);
        pendingScreens.push(screen.id);
      }
    }

    console.log(`[Stitch latest] Returning ${designs.length} designs, pending=${pendingScreens.length}`);
    // pending: screens detectadas pero con imagen aún no disponible —
    // el cliente sigue sondeando en lugar de rendir prematuramente.
    return NextResponse.json({ designs, designId: lastDesignId, pending: pendingScreens });
  } catch (error) {
    console.error("[Stitch API latest] Error:", error);
    return NextResponse.json({ designs: [], pending: [] }, { status: 200 });
  }
  // NO cerrar stitch client — AbortError al hacer close() en poll
}
