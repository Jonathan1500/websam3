import { createClient } from '@/lib/supabase/server';
import type { QuoteAnalysis } from '@/ai/prompts/quote';

export interface PricingBreakdown {
  technology: string;
  hours: { min: number; max: number };
  rate: number;
  multiplier: number;
  subtotal: number;
}

export interface PricingResult {
  min: number;
  max: number;
  currency: string;
  breakdown: PricingBreakdown;
}

interface PricingRule {
  technology: string;
  base_rate: number;
  complexity_multipliers: {
    low: number;
    medium: number;
    high: number;
  };
}

const DEFAULT_RULES: PricingRule[] = [
  {
    technology: 'default',
    base_rate: 75,
    complexity_multipliers: { low: 1.0, medium: 1.3, high: 1.8 },
  },
];

function getComplexityMultiplier(
  complexity: 'low' | 'medium' | 'high'
): number {
  const multipliers = { low: 1.0, medium: 1.3, high: 1.8 };
  return multipliers[complexity];
}

function matchTechnology(
  tech: string,
  rules: PricingRule[]
): PricingRule {
  const normalizedTech = tech.toLowerCase().replace(/[^a-z]/g, '');

  const match = rules.find((rule) => {
    const normalizedRule = rule.technology.toLowerCase().replace(/[^a-z]/g, '');
    return (
      normalizedTech.includes(normalizedRule) ||
      normalizedRule.includes(normalizedTech)
    );
  });

  return match || rules[0];
}

export const pricingEngine = {
  async calculatePricing(analysis: QuoteAnalysis): Promise<PricingResult> {
    let rules: PricingRule[] = DEFAULT_RULES;

    try {
      const supabase = await createClient();
      const { data, error } = await supabase
        .from('pricing_rules')
        .select('*')
        .eq('active', true);

      if (!error && data && data.length > 0) {
        rules = data.map((row: { technology: string; base_rate: number; complexity_multipliers: Record<string, number> }) => ({
          technology: row.technology,
          base_rate: row.base_rate,
          complexity_multipliers: row.complexity_multipliers || {
            low: 1.0,
            medium: 1.3,
            high: 1.8,
          },
        }));
      }
    } catch (error) {
      console.error('[Pricing Engine] Failed to fetch rules, using defaults:', error);
    }

    const primaryTech =
      analysis.suggested_tech.length > 0
        ? analysis.suggested_tech[0]
        : 'default';

    const matchedRule = matchTechnology(primaryTech, rules);
    const complexityMultiplier = getComplexityMultiplier(analysis.complexity);

    const hoursMin = analysis.estimated_hours_min;
    const hoursMax = analysis.estimated_hours_max;
    const rate = matchedRule.base_rate;

    const min = Math.round(hoursMin * rate * complexityMultiplier);
    const max = Math.round(hoursMax * rate * complexityMultiplier);

    return {
      min,
      max,
      currency: 'USD',
      breakdown: {
        technology: primaryTech,
        hours: { min: hoursMin, max: hoursMax },
        rate,
        multiplier: complexityMultiplier,
        subtotal: Math.round(((min + max) / 2)),
      },
    };
  },
};
