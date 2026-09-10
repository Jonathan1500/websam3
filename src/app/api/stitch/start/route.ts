import { NextResponse } from "next/server";
import { z } from "zod";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

const StartSchema = z.object({
  jobToken: z
    .string()
    .regex(/^[A-Za-z0-9-]{8,64}$/, "jobToken inválido"),
  service: z.string().optional(),
});

// Crea (o reutiliza) un proyecto Stitch para un intento de generación.
// Es rápido (sin IA), así el cliente puede luego sondear los diseños
// aunque la generación supere el límite de 60s del serverless.
export async function POST(request: Request) {
  let stitchClient: { close: () => Promise<void> } | null = null;

  try {
    const body = await request.json();
    const parsed = StartSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Solicitud inválida." },
        { status: 400 }
      );
    }

    if (!process.env.STITCH_API_KEY) {
      return NextResponse.json(
        {
          error:
            "STITCH_API_KEY no configurada. Agrega tu API key en .env.local",
        },
        { status: 500 }
      );
    }

    const { stitch } = await import("@google/stitch-sdk");
    stitchClient = stitch as unknown as { close: () => Promise<void> };

    const { jobToken, service } = parsed.data;

    console.log(`[Stitch start] Looking for project with token: ${jobToken}`);
    const projects = await stitch.projects();
    console.log(`[Stitch start] Found ${projects.length} existing projects`);
    const existing = projects.find((p) => {
      const title =
        (p as unknown as { data?: { title?: unknown } }).data?.title ?? "";
      return typeof title === "string" && title.includes(jobToken);
    });

    const project =
      existing ??
      (await stitch.createProject(
        `Cotizacion ${service || "proyecto"} ${jobToken}`
      ));
    console.log(`[Stitch start] Project: ${project.id} (existing: ${Boolean(existing)})`);

    const screens = await project.screens();
    console.log(`[Stitch start] Known screens: ${screens.map(s => s.id).join(", ") || "(none)"}`);

    return NextResponse.json({
      projectId: project.id,
      knownScreenIds: screens.map((s) => s.id),
    });
  } catch (error) {
    console.error("[Stitch API start] Error:", error);
    return NextResponse.json(
      { error: "No pudimos preparar la generación. Inténtalo de nuevo." },
      { status: 500 }
    );
  } finally {
    try {
      await stitchClient?.close();
    } catch {
      // Cierre best-effort
    }
  }
}
