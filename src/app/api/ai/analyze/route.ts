import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { aiEngine } from '@/ai/engine';

const AnalyzeRequestSchema = z.object({
  requirements: z.object({
    project_type: z.string(),
    features: z.array(z.string()),
    budget_range: z.string().nullable().optional(),
    deadline: z.string().nullable().optional(),
    technology_preferences: z.array(z.string()).nullable().optional(),
    design_status: z
      .enum(['not_started', 'in_progress', 'completed', 'has_designs'])
      .optional(),
    domain_status: z.enum(['none', 'purchased', 'needs_help']).optional(),
  }),
  conversation_history: z.array(z.string()).optional(),
});

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string): boolean {
  const now = Date.now();
  const limit = 3;
  const windowMs = 60 * 60 * 1000;

  const record = rateLimitMap.get(ip);

  if (!record || now > record.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    return true;
  }

  if (record.count >= limit) {
    return false;
  }

  record.count++;
  return true;
}

export async function POST(request: Request) {
  try {
    const ip =
      request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      request.headers.get('x-real-ip') ||
      'unknown';

    if (!checkRateLimit(ip)) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Maximum 3 requests per hour.' },
        { status: 429 }
      );
    }

    const body = await request.json();
    const validationResult = AnalyzeRequestSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: validationResult.error.flatten() },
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
