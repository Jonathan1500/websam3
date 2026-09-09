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
  currentMessage?: string;
}): string {
  const { service, projectType, currentMessage } = context;
  const text = `${currentMessage ?? ''} ${service ?? ''}`.toLowerCase();

  const mentions = (...keywords: string[]) =>
    keywords.some((kw) => text.includes(kw));

  // Respuestas contextuales por tema para que el widget no repita siempre
  // lo mismo cuando la API de IA no esta configurada (AI_API_KEY vacia).
  if (mentions('woocommerce', 'tienda', 'e-commerce', 'ecommerce', 'catalogo', 'carrito')) {
    return `Perfecto, trabajamos con WooCommerce para tiendas en linea (catalogo, carrito, pagos, envios y cupones). Para darte una estimacion util, cuentame: cuantos productos tendrias y que metodo de pago quieres usar?`;
  }

  if (mentions('wordpress', 'wordpres', 'blog', 'pagina web', 'sitio web')) {
    return `Buena eleccion, desarrollamos sitios en WordPress a medida (rapidos, optimizados para SEO y faciles de administrar). Para orientarte mejor, que tipo de sitio necesitas: corporativo, blog, portafolio o algo con funciones especiales?`;
  }

  if (mentions('laravel', 'php', 'sistema', 'panel', 'dashboard', 'api')) {
    return `Trabajamos con Laravel para sistemas y aplicaciones robustas en PHP (paneles, APIs, roles de usuario). Que funcionalidad principal deberia tener tu sistema?`;
  }

  if (mentions('next.js', 'nextjs', 'react', 'aplicacion', 'app', 'saas', 'plataforma')) {
    return `Desarrollamos aplicaciones modernas con Next.js y React (rapidas y escalables). Que deberia hacer tu aplicacion y quienes la usarian?`;
  }

  if (
    mentions('inteligencia artificial', ' ia', 'chatbot', 'automatiza', 'automatizacion', 'bot')
  ) {
    return `Implementamos IA y automatizacion (chatbots, flujos automaticos, integracion con tus herramientas). Que tarea repetitiva te gustaria automatizar primero?`;
  }

  if (
    mentions('precio', 'costo', 'cotiz', 'presupuesto', 'cuanto', 'tarifa', 'cuesta')
  ) {
    return `Con gusto te preparamos una cotizacion. El precio depende del alcance (paginas, funciones, diseno). Cuentame que necesitas y te doy un rango estimado, te parece?`;
  }

  if (mentions('hola', 'buenas', 'buenos dias', 'buenas tardes', 'hey')) {
    return `Hola! Soy el asistente de SamDevGT. Trabajamos con WordPress, WooCommerce, Laravel, Next.js, IA y automatizacion. Que proyecto tienes en mente?`;
  }

  if (projectType) {
    return `Me encantaria ayudarte con tu proyecto de ${projectType}${service ? ` relacionado con ${service}` : ''}. Para darte la mejor estimacion, podrias contarme mas sobre las caracteristicas especificas que necesitas?`;
  }

  if (service) {
    return `Excelente opcion! Tenemos amplia experiencia con ${service}. Podrias contarme un poco mas sobre lo que estas buscando construir?`;
  }

  // Eco del mensaje para demostrar que el asistente si "escucho".
  if (currentMessage && currentMessage.trim().length > 0) {
    const short =
      currentMessage.trim().length > 80
        ? `${currentMessage.trim().slice(0, 80)}...`
        : currentMessage.trim();
    return `Gracias por tu mensaje sobre "${short}". Para ayudarte mejor, podrias darme un poco mas de contexto sobre lo que buscas (tipo de proyecto, objetivos, plazos)?`;
  }

  return "Gracias por contactarnos! Me encantaria conocer mas sobre tu proyecto. Podrias contarme que estas buscando construir y que requisitos tienes en mente?";
}

export function detectServiceFromMessage(message: string): string | undefined {
  const lower = message.toLowerCase();
  if (lower.includes('woocommerce') || lower.includes('tienda en linea') || lower.includes('tienda online')) {
    return 'WooCommerce';
  }
  if (lower.includes('wordpress') || lower.includes('wordpres')) {
    return 'WordPress';
  }
  if (lower.includes('laravel')) {
    return 'Laravel';
  }
  if (lower.includes('next.js') || lower.includes('nextjs') || lower.includes('react')) {
    return 'Next.js';
  }
  if (
    lower.includes('inteligencia artificial') ||
    lower.includes('chatbot') ||
    lower.match(/\bia\b/)
  ) {
    return 'Inteligencia Artificial';
  }
  if (lower.includes('automatiz')) {
    return 'Automatizacion';
  }
  return undefined;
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
    currentMessage?: string;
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
