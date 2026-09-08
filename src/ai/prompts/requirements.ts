import { z } from 'zod';

export const RequirementsSchema = z.object({
  project_type: z.string(),
  features: z.array(z.string()),
  budget_range: z.string().optional(),
  deadline: z.string().optional(),
  technology_preferences: z.array(z.string()).optional(),
  design_status: z.enum(['not_started', 'in_progress', 'completed', 'has_designs']).optional(),
  domain_status: z.enum(['none', 'purchased', 'needs_help']).optional(),
});

export type Requirements = z.infer<typeof RequirementsSchema>;

export function getRequirementsPrompt(
  conversationHistory: string[],
  projectType: string
) {
  const formattedHistory = conversationHistory
    .map((msg, i) => `${i % 2 === 0 ? 'User' : 'Assistant'}: ${msg}`)
    .join('\n');

  const systemPrompt = `You are an expert requirements extractor for a web development agency. Analyze the conversation and extract structured project requirements.

Project Context: ${projectType}

Extract the following information from the conversation:

- project_type: The type of project (e.g., "e-commerce", "portfolio", "SaaS", "landing_page", "web_app", "mobile_app", "api", "other")
- features: List of specific features mentioned or discussed
- budget_range: Budget range if mentioned (e.g., "$5,000-$10,000", "under $5000", "flexible")
- deadline: Timeline or deadline if mentioned (e.g., "2 weeks", "end of month", "ASAP")
- technology_preferences: Any specific technologies mentioned (e.g., "React", "Next.js", "Shopify")
- design_status: Current state of design ("not_started", "in_progress", "completed", "has_designs")
- domain_status: Domain status ("none", "purchased", "needs_help")

Rules:
1. Only extract information that is explicitly mentioned or clearly implied
2. If information is not available, use null or omit the field
3. Be specific with features - extract individual capabilities
4. Normalize budget ranges to standard format
5. Look for keywords like "need", "want", "must have", "should have", "nice to have"

Respond with ONLY a JSON object matching this structure:
{
  "project_type": "string",
  "features": ["feature1", "feature2"],
  "budget_range": "string or null",
  "deadline": "string or null",
  "technology_preferences": ["tech1", "tech2"] or null,
  "design_status": "one of the enum values",
  "domain_status": "one of the enum values"
}`;

  const userMessage = `Extract requirements from this conversation:

${formattedHistory}

Return ONLY the JSON object with extracted requirements.`;

  return { systemPrompt, userMessage };
}
