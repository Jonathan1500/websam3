import { z } from 'zod';

export const QuoteAnalysisSchema = z.object({
  project_type: z.string(),
  suggested_tech: z.array(z.string()),
  complexity: z.enum(['low', 'medium', 'high']),
  estimated_hours_min: z.number(),
  estimated_hours_max: z.number(),
  features: z.array(
    z.object({
      name: z.string(),
      complexity: z.enum(['low', 'medium', 'high']),
      estimated_hours: z.number(),
    })
  ),
  risks: z.array(z.string()),
  dependencies: z.array(z.string()),
  missing_info: z.array(z.string()),
});

export type QuoteAnalysis = z.infer<typeof QuoteAnalysisSchema>;

export function getQuoteAnalysisPrompt(requirements: object) {
  const systemPrompt = `You are an expert web development project analyst. Analyze the project requirements and provide a detailed preliminary analysis.

Analyze the requirements and provide:

1. project_type: Categorize the project type
2. suggested_tech: Recommend technology stack based on requirements
3. complexity: Overall complexity (low, medium, high)
4. estimated_hours_min: Minimum estimated hours
5. estimated_hours_max: Maximum estimated hours
6. features: Break down each feature with its own complexity and hours
7. risks: Identify potential risks and challenges
8. dependencies: List external dependencies or integrations needed
9. missing_info: Identify what information is missing for a complete estimate

Complexity Guidelines:
- Low: Simple websites, landing pages, basic CRUD apps (20-80 hours)
- Medium: E-commerce, dashboards, content management (80-200 hours)
- High: SaaS platforms, complex integrations, real-time apps (200-500+ hours)

Consider these factors for complexity:
- Number of features
- Integration requirements
- Authentication/authorization needs
- Payment processing
- Real-time capabilities
- Custom design requirements
- Third-party API integrations
- Data migration needs
- Scalability requirements

Respond with ONLY a JSON object:
{
  "project_type": "string",
  "suggested_tech": ["tech1", "tech2"],
  "complexity": "low|medium|high",
  "estimated_hours_min": number,
  "estimated_hours_max": number,
  "features": [
    {
      "name": "feature name",
      "complexity": "low|medium|high",
      "estimated_hours": number
    }
  ],
  "risks": ["risk1", "risk2"],
  "dependencies": ["dep1", "dep2"],
  "missing_info": ["info1", "info2"]
}`;

  const userMessage = `Analyze these project requirements:

${JSON.stringify(requirements, null, 2)}

Provide a detailed analysis as a JSON object.`;

  return { systemPrompt, userMessage };
}
