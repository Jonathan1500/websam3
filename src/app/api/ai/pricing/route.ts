import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient } from "@/lib/supabase/server";
import { pricingEngine } from "@/ai/pricing-engine";
import type { QuoteAnalysis } from "@/ai/prompts/quote";
import { checkRateLimit, getClientIP, RATE_LIMITS } from "@/lib/rate-limit";
import { logSecurityEvent } from "@/lib/security-logger";

const PricingRequestSchema = z.object({
  analysis_id: z.string().uuid(),
});

export async function POST(request: Request) {
  const ip = getClientIP(request);

  const rateLimit = checkRateLimit(`pricing:${ip}`, RATE_LIMITS.pricing);
  if (!rateLimit.allowed) {
    logSecurityEvent({
      type: "rate_limit_exceeded",
      ip,
      path: "/api/ai/pricing",
      details: { remaining: rateLimit.remaining },
    });
    return NextResponse.json(
      { error: "Rate limit exceeded. Please try again later." },
      { status: 429 }
    );
  }

  try {
    const body = await request.json();
    const validationResult = PricingRequestSchema.safeParse(body);

    if (!validationResult.success) {
      logSecurityEvent({
        type: "invalid_input",
        ip,
        path: "/api/ai/pricing",
        details: { errors: validationResult.error.flatten() },
      });
      return NextResponse.json(
        { error: "Invalid request", details: validationResult.error.flatten() },
        { status: 400 }
      );
    }

    const { analysis_id } = validationResult.data;

    const supabase = await createClient();
    const { data: analysis, error: fetchError } = await supabase
      .from('ai_analysis')
      .select('*')
      .eq('id', analysis_id)
      .single();

    if (fetchError || !analysis) {
      return NextResponse.json(
        { error: 'Analysis not found' },
        { status: 404 }
      );
    }

    const quoteAnalysis: QuoteAnalysis = {
      project_type: analysis.project_type,
      suggested_tech: analysis.suggested_tech || [],
      complexity: analysis.complexity,
      estimated_hours_min: analysis.estimated_hours_min,
      estimated_hours_max: analysis.estimated_hours_max,
      features: analysis.features || [],
      risks: analysis.risks || [],
      dependencies: analysis.dependencies || [],
      missing_info: analysis.missing_info || [],
    };

    const pricing = await pricingEngine.calculatePricing(quoteAnalysis);

    try {
      const { error: updateError } = await supabase
        .from('ai_analysis')
        .update({
          pricing_min: pricing.min,
          pricing_max: pricing.max,
          pricing_currency: pricing.currency,
          pricing_breakdown: pricing.breakdown,
          status: 'priced',
        })
        .eq('id', analysis_id);

      if (updateError) {
        console.error('[Pricing API] Failed to update analysis:', updateError);
      }
    } catch (dbError) {
      console.error('[Pricing API] Database error:', dbError);
    }

    return NextResponse.json({ pricing, analysis_id });
  } catch (error) {
    console.error('[Pricing API] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
