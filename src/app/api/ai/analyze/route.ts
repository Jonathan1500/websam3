import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { aiEngine } from "@/ai/engine";
import { checkRateLimit, getClientIP, RATE_LIMITS } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-logger";

const AnalyzeRequestSchema = z.object({
  requirements: z.object({
    project_type: z.string().min(1).max(100),
    features: z.array(z.string().max(200)).max(20),
    budget_range: z.string().nullable().optional().refine(
      (val) => !val || val.length <= 100,
      "Budget range too long"
    ),
    deadline: z.string().nullable().optional().refine(
      (val) => !val || val.length <= 100,
      "Deadline too long"
    ),
    technology_preferences: z.array(z.string().max(50)).nullable().optional(),
    design_status: z
      .enum(["not_started", "in_progress", "completed", "has_designs"])
      .optional(),
    domain_status: z.enum(["none", "purchased", "needs_help"]).optional(),
  }),
  conversation_history: z.array(z.string().max(5000)).max(50).optional(),
});

export async function POST(request: Request) {
  const ip = getClientIP(request);

  const rateLimit = checkRateLimit(`analyze:${ip}`, RATE_LIMITS.analyze);
  if (!rateLimit.allowed) {
    logSecurityEvent({
      type: "rate_limit_exceeded",
      ip,
      path: "/api/ai/analyze",
      details: { remaining: rateLimit.remaining },
    });
    return NextResponse.json(
      { error: "Rate limit exceeded. Maximum 3 requests per hour." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const validationResult = AnalyzeRequestSchema.safeParse(body);

    if (!validationResult.success) {
      logSecurityEvent({
        type: "invalid_input",
        ip,
        path: "/api/ai/analyze",
        details: { errors: validationResult.error.flatten() },
      });
      return NextResponse.json(
        { error: "Invalid request", details: validationResult.error.flatten() },
        { status: 400 }
      );
    }

    const { requirements } = validationResult.data;

    const analysis = await aiEngine.analyzeProject(requirements);

    try {
      const supabase = await createClient();
      const { error: insertError } = await supabase.from('ai_analysis').insert({
        project_type: analysis.project_type,
        complexity: analysis.complexity,
        estimated_hours_min: analysis.estimated_hours_min,
        estimated_hours_max: analysis.estimated_hours_max,
        suggested_tech: analysis.suggested_tech,
        features: analysis.features,
        risks: analysis.risks,
        dependencies: analysis.dependencies,
        missing_info: analysis.missing_info,
        requirements: requirements,
        status: 'completed',
      });

      if (insertError) {
        console.error('[Analyze API] Failed to save analysis:', insertError);
      }
    } catch (dbError) {
      console.error('[Analyze API] Database error:', dbError);
    }

    return NextResponse.json({ analysis });
  } catch (error) {
    console.error('[Analyze API] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
