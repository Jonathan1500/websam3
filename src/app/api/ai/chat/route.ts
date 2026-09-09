import { NextResponse } from "next/server";
import { z } from "zod";
import { aiEngine, detectServiceFromConversation } from "@/ai/engine";
import { checkRateLimit, getClientIP, RATE_LIMITS } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-logger";

const ChatRequestSchema = z.object({
  message: z
    .string()
    .min(1)
    .max(5000)
    .refine(
      (val) => val.trim().length > 0,
      "Message cannot be empty or whitespace"
    ),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "assistant"]),
        content: z.string().max(10000),
      })
    )
    .max(50)
    .optional(),
});

export async function POST(request: Request) {
  const ip = getClientIP(request);

  const rateLimit = checkRateLimit(`chat:${ip}`, RATE_LIMITS.chat);
  if (!rateLimit.allowed) {
    logSecurityEvent({
      type: "rate_limit_exceeded",
      ip,
      path: "/api/ai/chat",
      details: { remaining: rateLimit.remaining },
    });
    return NextResponse.json(
      { error: "Too many requests. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const validationResult = ChatRequestSchema.safeParse(body);

    if (!validationResult.success) {
      logSecurityEvent({
        type: "invalid_input",
        ip,
        path: "/api/ai/chat",
        details: { errors: validationResult.error.flatten() },
      });
      return NextResponse.json(
        {
          error: "Invalid request",
          details: validationResult.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { message, history } = validationResult.data;

    // Try to save to Supabase if configured
    const hasSupabase =
      process.env.NEXT_PUBLIC_SUPABASE_URL &&
      process.env.NEXT_PUBLIC_SUPABASE_URL !== "https://placeholder.supabase.co";

    let conversationId: string | null = null;

    if (hasSupabase) {
      try {
        const { createClient } = await import("@/lib/supabase/server");
        const supabase = await createClient();

        // Create lead
        const { data: lead } = await supabase
          .from("leads")
          .insert({
            source: "web_chat",
            status: "new",
          })
          .select("id")
          .single();

        if (lead) {
          // Create conversation
          const { data: conv } = await supabase
            .from("conversations")
            .insert({
              lead_id: lead.id,
              status: "active",
              channel: "web",
            })
            .select("id")
            .single();

          conversationId = conv?.id ?? null;

          // Save user message
          if (conversationId) {
            await supabase.from("messages").insert({
              conversation_id: conversationId,
              role: "user",
              content: message,
            });
          }
        }
      } catch (err) {
        console.warn("[Chat API] Supabase not available, using AI only:", err);
      }
    }

    // Analyze intent
    const intent = await aiEngine.analyzeIntent(message);

    // Build conversation history for AI (incluye historial previo + mensaje
    // actual; antes solo iba el historial viejo y el modelo nunca veia lo
    // que el usuario acababa de escribir).
    const conversationHistory: string[] = [];
    if (history) {
      history.forEach((m) => conversationHistory.push(`${m.role}: ${m.content}`));
    }
    conversationHistory.push(`user: ${message}`);

    // Detectar servicio con TODA la conversacion para no perder el hilo
    // (ej. "50 productos" sigue siendo la tienda WooCommerce anterior).
    const service = detectServiceFromConversation(conversationHistory);

    let projectType: string | undefined;
    if (
      intent.intent === "quote_request" ||
      intent.intent === "project_discussion"
    ) {
      const requirements = await aiEngine.extractRequirements(
        conversationHistory,
        "web_app"
      );
      projectType = requirements.project_type;
    }

    // Generate AI response (se pasa el mensaje actual + servicio para que
    // la respuesta sea especifica y no siempre la misma).
    const response = await aiEngine.generateResponse({
      service,
      projectType,
      conversationHistory,
      currentMessage: message,
    });

    // Save assistant message to Supabase if available
    if (hasSupabase && conversationId) {
      try {
        const { createClient } = await import("@/lib/supabase/server");
        const supabase = await createClient();
        await supabase.from("messages").insert({
          conversation_id: conversationId,
          role: "assistant",
          content: response,
        });
      } catch {
        // Ignore - response already generated
      }
    }

    return NextResponse.json({
      response,
      intent,
      conversation_id: conversationId,
    });
  } catch (error) {
    console.error("[Chat API] Error:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
