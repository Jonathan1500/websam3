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

const PRICE_KEYWORDS = [
  'precio',
  'costo',
  'cotiz',
  'presupuesto',
  'cuanto',
  'cuesta',
  'tarifa',
  'vale',
  'sale',
];
const INSIST_KEYWORDS = [
  'unicamente',
  'únicamente',
  'solamente',
  'solo dame',
  'sólo dame',
  'solo quiero',
  'ya dime',
  'dame el precio',
  'sin rodeos',
  'directo',
  'de una vez',
];

function mentionsAny(text: string, keywords: string[]): boolean {
  return keywords.some((kw) => text.includes(kw));
}

function countPriceAsks(lines: string[]): number {
  return lines.filter(
    (line) =>
      line.startsWith('user:') && mentionsAny(line, PRICE_KEYWORDS)
  ).length;
}

function extractDetails(fullText: string): string[] {
  const details: string[] = [];
  const productsMatch = fullText.match(/(\d+)\s*productos?/);
  if (productsMatch) details.push(`${productsMatch[1]} productos`);
  if (
    fullText.includes('sin pago') ||
    fullText.includes('no llevar') ||
    fullText.includes('sin pasarela')
  ) {
    details.push('sin pagos en linea');
  }
  if (
    fullText.includes('cotiz') &&
    (fullText.includes('solo') || fullText.includes('solamente'))
  ) {
    details.push('modo catalogo con cotizador');
  } else if (fullText.includes('catalogo')) {
    details.push('tipo catalogo');
  }
  if (
    fullText.includes('solo una pagina') ||
    fullText.includes('una sola pagina') ||
    fullText.includes('una página') ||
    fullText.includes('landing')
  ) {
    details.push('de una sola pagina');
  }
  return details;
}

export interface ConversationSummary {
  service?: string;
  details: string[];
  priceAsks: number;
  description: string;
  userMessages: number;
}

// Resume la conversacion (historial con formato "role: contenido" + mensaje
// actual) para ofrecer/generar la cotizacion desde el chat.
export function summarizeConversation(
  conversationHistory: string[],
  currentMessage: string
): ConversationSummary {
  const service = detectServiceFromConversation([
    ...conversationHistory,
    `user: ${currentMessage}`,
  ]);
  const fullText =
    `${conversationHistory.join('\n')} ${currentMessage} ${service ?? ''}`.toLowerCase();
  const lowered = conversationHistory.map((l) => l.toLowerCase());
  const userLines = lowered
    .filter((l) => l.startsWith('user:'))
    .map((l) => l.replace(/^user:\s*/, '').trim())
    .filter(Boolean);
  const currentClean = currentMessage.trim();
  if (currentClean && !userLines.includes(currentClean.toLowerCase())) {
    userLines.push(currentClean.toLowerCase());
  }
  const description = userLines
    .filter(
      (l) =>
        !/^(hola|buenas|buenos dias|buenas tardes|hey|gracias)\b/.test(l) ||
        l.length > 30
    )
    .join('. ');
  return {
    service,
    details: extractDetails(fullText),
    priceAsks: countPriceAsks(lowerLines(conversationHistory)),
    description,
    userMessages: userLines.length,
  };
}

function lowerLines(lines: string[]): string[] {
  return lines.map((l) => l.toLowerCase());
}

function priceEstimateFor(fullText: string): string {
  const isStore =
    fullText.includes('woocommerce') ||
    fullText.includes('tienda') ||
    fullText.includes('catalogo') ||
    fullText.includes('carrito') ||
    fullText.includes('productos');
  const noPayments =
    fullText.includes('sin pago') ||
    fullText.includes('no llevar') ||
    fullText.includes('sin pasarela') ||
    (fullText.includes('cotiz') && fullText.includes('solo'));
  const singlePage =
    fullText.includes('solo una pagina') ||
    fullText.includes('una sola pagina') ||
    fullText.includes('landing');

  if (isStore && noPayments) {
    return 'Q8,000 – Q18,000';
  }
  if (isStore) {
    return 'Q12,000 – Q25,000';
  }
  if (singlePage) {
    return 'Q2,500 – Q6,000';
  }
  if (fullText.includes('laravel') || fullText.includes('sistema')) {
    return 'desde Q15,000';
  }
  if (
    fullText.includes('next.js') ||
    fullText.includes('nextjs') ||
    fullText.includes('saas') ||
    fullText.includes('plataforma')
  ) {
    return 'desde Q15,000';
  }
  if (fullText.includes('wordpress') || fullText.includes('wordpres')) {
    return 'Q6,000 – Q15,000';
  }
  return 'Q6,000 – Q18,000';
}

function generateAssistantFallback(context: {
  service?: string;
  projectType?: string;
  currentMessage?: string;
  conversationHistory?: string[];
}): string {
  const {
    service,
    projectType,
    currentMessage = '',
    conversationHistory = [],
  } = context;
  const current = currentMessage.toLowerCase();
  const historyText = conversationHistory.join('\n').toLowerCase();
  const fullText =
    `${historyText} ${current} ${service ?? ''}`.toLowerCase();

  // El route agrega el mensaje actual al final de conversationHistory;
  // para contar lo YA preguntado/dicho usamos solo las lineas previas
  // (solo se excluye la ultima si es el mensaje actual, no todas las
  // iguales, para no perder repeticiones legitimas del usuario).
  const currentLine = `user: ${currentMessage.trim().toLowerCase()}`;
  const lowered = conversationHistory.map((l) => l.toLowerCase());
  const lastIsCurrent =
    lowered.length > 0 && lowered[lowered.length - 1].trim() === currentLine;
  const priorLines = lastIsCurrent ? lowered.slice(0, -1) : lowered;
  const priorText = priorLines.join('\n');

  const mentions = (...keywords: string[]) =>
    keywords.some((kw) => fullText.includes(kw));
  const currentMentions = (...keywords: string[]) =>
    keywords.some((kw) => current.includes(kw));

  const priceAsksInHistory = countPriceAsks(priorLines);
  const currentAsksPrice = mentionsAny(current, PRICE_KEYWORDS);
  const insists =
    mentionsAny(current, INSIST_KEYWORDS) ||
    (currentAsksPrice && priceAsksInHistory >= 1);
  const details = extractDetails(fullText);
  const detailsText =
    details.length > 0 ? ` (${details.join(', ')})` : '';

  // 1) El usuario insiste en el precio o ya dio detalles despues de
  // pedir costo: DAR estimacion real, nunca repetir la pregunta.
  // Se varia la redaccion segun el estado para no sonar repetitivo.
  if (insists || (currentAsksPrice && details.length > 0)) {
    // Si ya pidio precio 3+ veces, escalar a cotizacion formal con otro tono.
    if (priceAsksInHistory >= 3) {
      return `Te entiendo, quieres cerrar el numero${detailsText}. El rango orientativo es ${priceEstimateFor(fullText)} en GTQ y el precio final te lo dejo formal en /cotizar (respondemos en menos de 24h y podras descargar tu cotizacion en PDF). Lo preparamos con estos datos?`;
    }
    // Si ya dimos un rango antes, no repetirlo igual: referenciarlo y avanzar.
    if (priorText.includes('rango orientativo')) {
      return `Como te comentaba${detailsText}, el rango sigue siendo ${priceEstimateFor(fullText)} en GTQ. Para darte el precio cerrado lo dejamos formal en /cotizar y podras descargar tu cotizacion en PDF. Quieres que lo preparemos?`;
    }
    return `Perfecto, con lo que me cuentas${detailsText} te doy un rango orientativo: ${priceEstimateFor(fullText)} en GTQ (depende de diseno y funciones finales). Si quieres, lo dejamos formal en /cotizar, te confirmamos el precio cerrado y podras descargar tu cotizacion en PDF. Te parece si lo preparamos?`;
  }

  // 2) El usuario aporta detalles despues de haber pedido precio
  // (ej. "50 productos, sin pago"): reconocerlos y dar rango directo.
  const givesDetails =
    current.match(/\d+\s*productos?/) ||
    current.includes('sin pago') ||
    current.includes('no llevar') ||
    current.includes('sin pasarela') ||
    current.includes('solo una pagina') ||
    current.includes('una sola pagina');
  if (givesDetails && priceAsksInHistory >= 1) {
    return `Anotado${detailsText}. Para ese alcance el rango orientativo es ${priceEstimateFor(fullText)} en GTQ. Quieres que te prepare la cotizacion formal en /cotizar con estos datos? Podras descargarla en PDF.`;
  }

  // 3) Primera vez que pide precio sin detalles: UNA sola pregunta
  // especifica (no generica), y solo si el asistente no la hizo ya.
  if (currentAsksPrice) {
    const alreadyAskedProducts = priorText.includes('cuantos productos');
    const alreadyAskedScope = priorText.includes('que necesitas');
    if (
      mentions('woocommerce', 'tienda', 'catalogo', 'productos') &&
      !alreadyAskedProducts
    ) {
      return `Perfecto, trabajamos con WooCommerce para tiendas en linea (catalogo, carrito, pagos, envios y cupones). Para darte una estimacion util, cuentame: cuantos productos tendrias y que metodo de pago quieres usar?`;
    }
    if (!alreadyAskedScope) {
      return `Con gusto te doy un rango. Para estimar bien necesito 2 datos: que debe incluir el proyecto y si tienes diseno o referencia. Me cuentas esos 2 puntos?`;
    }
    // Ya preguntamos antes: no repetir, dar rango con lo que hay.
    return `Con lo que me has contado${detailsText} el rango orientativo es ${priceEstimateFor(fullText)} en GTQ. Si me das 1-2 detalles mas (paginas o funciones clave) lo afino. Quieres que lo dejemos formal en /cotizar? Ahi podras descargar tu cotizacion en PDF.`;
  }

  // 4) Respuestas por tema usando TODA la conversacion (no solo el
  // mensaje actual), para no perder el hilo.
  if (mentions('woocommerce', 'tienda', 'catalogo', 'carrito')) {
    // Si ya se hablo de tienda, no reiniciar la conversacion.
    if (priceAsksInHistory >= 1 || details.length > 0) {
      return `Siguiendo con tu tienda${detailsText}: el rango orientativo es ${priceEstimateFor(fullText)} en GTQ. Quieres que preparemos tu cotizacion en /cotizar? Podras descargarla en PDF.`;
    }
    return `Perfecto, trabajamos con WooCommerce para tiendas en linea (catalogo, carrito, pagos, envios y cupones). Para darte una estimacion util, cuentame: cuantos productos tendrias y que metodo de pago quieres usar?`;
  }

  if (currentMentions('solo una pagina', 'una sola pagina', 'landing')) {
    if (details.length > 0 || priceAsksInHistory >= 1) {
      return `Entendido: una sola pagina${detailsText}. El rango orientativo para una landing asi es ${priceEstimateFor(fullText)} en GTQ. La dejamos formal en /cotizar? Podras descargar tu cotizacion en PDF.`;
    }
  }

  if (mentions('wordpress', 'wordpres', 'blog', 'pagina web', 'sitio web')) {
    return `Buena eleccion, desarrollamos sitios en WordPress a medida (rapidos, optimizados para SEO y faciles de administrar). Para orientarte mejor, que tipo de sitio necesitas: corporativo, blog, portafolio o tienda?`;
  }

  if (mentions('laravel', 'sistema', 'panel', 'dashboard')) {
    return `Trabajamos con Laravel para sistemas y aplicaciones robustas en PHP (paneles, APIs, roles de usuario). Que funcionalidad principal deberia tener tu sistema?`;
  }

  if (
    mentions('next.js', 'nextjs', 'saas', 'plataforma') ||
    (mentions('react', 'aplicacion', 'app') && !mentions('whatsapp'))
  ) {
    return `Desarrollamos aplicaciones modernas con Next.js y React (rapidas y escalables). Que deberia hacer tu aplicacion y quienes la usarian?`;
  }

  if (
    mentions('inteligencia artificial', 'chatbot', 'automatiz') ||
    fullText.match(/\bia\b/)
  ) {
    return `Implementamos IA y automatizacion (chatbots, flujos automaticos, integracion con tus herramientas). Que tarea repetitiva te gustaria automatizar primero?`;
  }

  if (currentMentions('hola', 'buenas', 'buenos dias', 'buenas tardes', 'hey') && conversationHistory.length <= 2) {
    return `Hola! Soy el asistente de SamDevGT. Trabajamos con WordPress, WooCommerce, Laravel, Next.js, IA y automatizacion. Que proyecto tienes en mente?`;
  }

  if (projectType) {
    return `Me encantaria ayudarte con tu proyecto de ${projectType}${service ? ` relacionado con ${service}` : ''}${detailsText}. Para darte la mejor estimacion, podrias contarme mas sobre las caracteristicas especificas que necesitas?`;
  }

  if (service) {
    return `Excelente opcion! Tenemos amplia experiencia con ${service}${detailsText}. Podrias contarme un poco mas sobre lo que estas buscando construir?`;
  }

  // 5) Eco con contexto: si hay hilo previo, referenciarlo en vez de
  // pedir "mas contexto" en generico.
  if (currentMessage && currentMessage.trim().length > 0) {
    const short =
      currentMessage.trim().length > 80
        ? `${currentMessage.trim().slice(0, 80)}...`
        : currentMessage.trim();
    if (details.length > 0 || priceAsksInHistory >= 1) {
      return `Tomando en cuenta lo anterior${detailsText}, sobre "${short}": el rango orientativo es ${priceEstimateFor(fullText)} en GTQ. Quieres que lo dejemos formal en /cotizar? Podras descargar tu cotizacion en PDF.`;
    }
    return `Gracias por tu mensaje sobre "${short}". Para ayudarte mejor, podrias darme un poco mas de contexto sobre lo que buscas (tipo de proyecto, objetivos, plazos)?`;
  }

  return "Gracias por contactarnos! Me encantaria conocer mas sobre tu proyecto. Podrias contarme que estas buscando construir y que requisitos tienes en mente?";
}

export function detectServiceFromMessage(message: string): string | undefined {
  return detectServiceFromConversation([message]);
}

// Detecta el servicio usando TODA la conversacion (historial + mensaje
// actual) con prioridad tienda > wordpress > resto, para no perder el hilo
// cuando el usuario escribe mensajes cortos como "50 productos" o "solo una pagina".
export function detectServiceFromConversation(
  lines: string[]
): string | undefined {
  const text = lines.join('\n').toLowerCase();
  if (
    text.includes('woocommerce') ||
    text.includes('tienda en linea') ||
    text.includes('tienda online') ||
    text.includes('tienda') ||
    text.includes('catalogo') ||
    text.includes('carrito')
  ) {
    return 'WooCommerce';
  }
  if (text.includes('wordpress') || text.includes('wordpres')) {
    return 'WordPress';
  }
  if (text.includes('laravel')) {
    return 'Laravel';
  }
  if (
    text.includes('next.js') ||
    text.includes('nextjs') ||
    text.includes('saas') ||
    text.includes('plataforma')
  ) {
    return 'Next.js';
  }
  if (
    text.includes('inteligencia artificial') ||
    text.includes('chatbot') ||
    text.match(/\bia\b/)
  ) {
    return 'Inteligencia Artificial';
  }
  if (text.includes('automatiz')) {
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
  }
}
