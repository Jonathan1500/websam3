import { getIntentPrompt, type Intent } from '@/ai/prompts/intent';
import {
  getRequirementsPrompt,
  type Requirements,
} from '@/ai/prompts/requirements';
import { getQuoteAnalysisPrompt, type QuoteAnalysis } from '@/ai/prompts/quote';
import { getAssistantPrompt } from '@/ai/prompts/assistant';
import { aiService } from '@/services/ai-service';

function parseAIResponse<T>(text: string): T | null {
  try {
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) return null;
    return JSON.parse(jsonMatch[0]) as T;
  } catch {
    return null;
  }
}

function detectIntentFallback(message: string): { intent: Intent; confidence: number } {
  const lower = message.toLowerCase();

  const patterns: [Intent, string[]][] = [
    [
      'quote_request',
      ['cost', 'price', 'quote', 'estimate', 'how much', 'budget', 'pricing', 'rate', 'costaria', 'presupuesto', 'cotiza', 'precio', 'cuanto', 'tarifa', 'costo'],
    ],
    [
      'service_inquiry',
      ['service', 'offer', 'do you', 'can you', 'capabilities', 'process', 'how do you', 'servicio', 'ofrecen', 'pueden', 'hacen', 'trabajan', 'experiencia', 'tecnologia', 'tecnologias'],
    ],
    [
      'support',
      ['help', 'issue', 'bug', 'broken', 'fix', 'problem', 'error', 'not working', 'ayuda', 'problema', 'arreglar', 'error', 'funciona', 'roto'],
    ],
    [
      'project_discussion',
      ['feature', 'requirement', 'need', 'want', 'build', 'create', 'develop', 'project', 'necesito', 'quiero', 'crear', 'desarrollar', 'proyecto', 'caracteristica', 'requisito'],
    ],
  ];

  for (const [intent, keywords] of patterns) {
    if (keywords.some((kw) => lower.includes(kw))) {
      return { intent, confidence: 0.7 };
    }
  }

  return { intent: 'general', confidence: 0.5 };
}

function extractRequirementsFallback(
  _conversationHistory: string[],
  projectType: string
): Requirements {
  return {
    project_type: projectType || 'unknown',
    features: [],
    budget_range: undefined,
    deadline: undefined,
    technology_preferences: undefined,
    design_status: 'not_started',
    domain_status: 'none',
  };
}

function analyzeProjectFallback(requirements: object): QuoteAnalysis {
  const reqs = requirements as Record<string, unknown>;
  const features = Array.isArray(reqs.features) ? (reqs.features as string[]) : [];
  const featureCount = features.length;

  let complexity: 'low' | 'medium' | 'high' = 'low';
  let hoursMin = 20;
  let hoursMax = 80;

  if (featureCount > 10) {
    complexity = 'high';
    hoursMin = 200;
    hoursMax = 500;
  } else if (featureCount > 5) {
    complexity = 'medium';
    hoursMin = 80;
    hoursMax = 200;
  }

  return {
    project_type: (reqs.project_type as string) || 'web_app',
    suggested_tech: ['Next.js', 'TypeScript', 'Tailwind CSS'],
    complexity,
    estimated_hours_min: hoursMin,
    estimated_hours_max: hoursMax,
    features: features.map((f) => ({
      name: f,
      complexity: 'medium' as const,
      estimated_hours: Math.round((hoursMin + hoursMax) / featureCount / 2),
    })),
    risks: ['Scope creep', 'Timeline delays due to feedback cycles'],
    dependencies: ['Client feedback and approval'],
    missing_info: ['Detailed feature specifications', 'Design assets', 'Budget confirmation'],
  };
}

function generateAssistantFallback(context: {
  service?: string;
  projectType?: string;
}): string {
  const { service, projectType } = context;

  if (projectType) {
    return `Me encantaria ayudarte con tu proyecto de ${projectType}${service ? ` relacionado con ${service}` : ''}. Para darte la mejor estimacion, podrias contarme mas sobre las caracteristicas especificas que necesitas?`;
  }

  if (service) {
    return `Excelente opcion! Tenemos amplia experiencia con ${service}. Podrias contarme un poco mas sobre lo que estas buscando construir?`;
  }

  return "Gracias por contactarnos! Me encantaria conocer mas sobre tu proyecto. Podrias contarme que estas buscando construir y que requisitos tienes en mente?";
}

export const aiEngine = {
  async analyzeIntent(
    message: string
  ): Promise<{ intent: Intent; confidence: number }> {
    try {
      const { systemPrompt, userMessage } = getIntentPrompt(message);
      const response = await aiService.chat(systemPrompt, userMessage);

      if (!response) {
        return detectIntentFallback(message);
      }

      const parsed = parseAIResponse<{ intent: string; confidence: number }>(
        response
      );

      if (!parsed || !parsed.intent) {
        return detectIntentFallback(message);
      }

      const validIntents: Intent[] = [
        'quote_request',
        'service_inquiry',
        'support',
        'general',
        'project_discussion',
      ];

      const intent = validIntents.includes(parsed.intent as Intent)
        ? (parsed.intent as Intent)
        : 'general';

      return {
        intent,
        confidence: Math.min(Math.max(parsed.confidence || 0.5, 0), 1),
      };
    } catch (error) {
      console.error('[AI Engine] Intent analysis failed:', error);
      return detectIntentFallback(message);
    }
  },

  async extractRequirements(
    conversationHistory: string[],
    projectType: string
  ): Promise<Requirements> {
    try {
      const { systemPrompt, userMessage } = getRequirementsPrompt(
        conversationHistory,
        projectType
      );
      const response = await aiService.chat(systemPrompt, userMessage);

      if (!response) {
        return extractRequirementsFallback(conversationHistory, projectType);
      }

      const parsed = parseAIResponse<Requirements>(response);

      if (!parsed) {
        return extractRequirementsFallback(conversationHistory, projectType);
      }

      return {
        project_type: parsed.project_type || projectType,
        features: Array.isArray(parsed.features) ? parsed.features : [],
        budget_range: parsed.budget_range || undefined,
        deadline: parsed.deadline || undefined,
        technology_preferences: parsed.technology_preferences || undefined,
        design_status: parsed.design_status || 'not_started',
        domain_status: parsed.domain_status || 'none',
      };
    } catch (error) {
      console.error('[AI Engine] Requirements extraction failed:', error);
      return extractRequirementsFallback(conversationHistory, projectType);
    }
  },

  async analyzeProject(requirements: object): Promise<QuoteAnalysis> {
    try {
      const { systemPrompt, userMessage } =
        getQuoteAnalysisPrompt(requirements);
      const response = await aiService.chat(systemPrompt, userMessage);

      if (!response) {
        return analyzeProjectFallback(requirements);
      }

      const parsed = parseAIResponse<QuoteAnalysis>(response);

      if (!parsed) {
        return analyzeProjectFallback(requirements);
      }

      return {
        project_type: parsed.project_type || 'web_app',
        suggested_tech: Array.isArray(parsed.suggested_tech)
          ? parsed.suggested_tech
          : ['Next.js'],
        complexity: ['low', 'medium', 'high'].includes(parsed.complexity)
          ? parsed.complexity
          : 'medium',
        estimated_hours_min: parsed.estimated_hours_min || 40,
        estimated_hours_max: parsed.estimated_hours_max || 120,
        features: Array.isArray(parsed.features) ? parsed.features : [],
        risks: Array.isArray(parsed.risks) ? parsed.risks : [],
        dependencies: Array.isArray(parsed.dependencies)
          ? parsed.dependencies
          : [],
        missing_info: Array.isArray(parsed.missing_info)
          ? parsed.missing_info
          : [],
      };
    } catch (error) {
      console.error('[AI Engine] Project analysis failed:', error);
      return analyzeProjectFallback(requirements);
    }
  },

  async generateResponse(context: {
    service?: string;
    projectType?: string;
    conversationHistory?: string[];
  }): Promise<string> {
    try {
      const { systemPrompt, userMessage } = getAssistantPrompt(context);
      const response = await aiService.chat(systemPrompt, userMessage);

      if (!response) {
        return generateAssistantFallback(context);
      }

      return response;
    } catch (error) {
      console.error('[AI Engine] Response generation failed:', error);
      return generateAssistantFallback(context);
    }
  },
};
