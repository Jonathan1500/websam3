interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatCompletionChoice {
  message: {
    content: string;
  };
}

interface ChatCompletionResponse {
  choices: ChatCompletionChoice[];
}

interface Provider {
  name: string;
  apiUrl: string;
  apiKey: string;
  model: string;
  extraHeaders?: Record<string, string>;
}

// La cadena de proveedores se construye en cada llamada (no en el import)
// para que los env vars de Vercel siempre apliquen.
// Orden: Gemini (primario) -> Groq -> OpenRouter. Solo se intentan los
// que tengan API key configurada. Si uno falla (429 cupo agotado, 401,
// 5xx, red), se intenta el siguiente automaticamente.
function buildProviderChain(): Provider[] {
  const chain: Provider[] = [];

  const geminiKey = process.env.AI_API_KEY || '';
  if (geminiKey) {
    chain.push({
      name: 'gemini',
      apiUrl:
        process.env.AI_API_URL ||
        'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions',
      apiKey: geminiKey,
      model: process.env.AI_MODEL || 'gemini-3.6-flash',
    });
  }

  const groqKey = process.env.GROQ_API_KEY || '';
  if (groqKey) {
    chain.push({
      name: 'groq',
      apiUrl: 'https://api.groq.com/openai/v1/chat/completions',
      apiKey: groqKey,
      model: process.env.GROQ_MODEL || 'llama-3.3-70b-versatile',
    });
  }

  const openrouterKey = process.env.OPENROUTER_API_KEY || '';
  if (openrouterKey) {
    chain.push({
      name: 'openrouter',
      apiUrl: 'https://openrouter.ai/api/v1/chat/completions',
      apiKey: openrouterKey,
      model:
        // Router automatico de modelos gratis: OpenRouter elige uno
        // disponible (los IDs :free especificos se dan de baja con frecuencia).
        process.env.OPENROUTER_MODEL || 'openrouter/free',
      extraHeaders: {
        'HTTP-Referer':
          process.env.NEXT_PUBLIC_APP_URL || 'https://websam3.vercel.app',
        'X-Title': 'SamDevGT Chat',
      },
    });
  }

  return chain;
}

async function callProvider(
  provider: Provider,
  messages: ChatMessage[],
  options?: { temperature?: number; maxTokens?: number }
): Promise<string | null> {
  try {
    const startTime = Date.now();

    const response = await fetch(provider.apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        Authorization: `Bearer ${provider.apiKey}`,
        ...provider.extraHeaders,
      },
      body: JSON.stringify({
        model: provider.model,
        messages,
        temperature: options?.temperature ?? 0.7,
        max_tokens: options?.maxTokens ?? 1000,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text().catch(() => 'Unknown error');
      // 429/402 = cupo agotado, 401/403 = key invalida, 5xx = caida:
      // en todos estos casos se intenta el siguiente proveedor.
      console.error(
        `[AI Service] ${provider.name} error ${response.status}: ${errorText.slice(0, 300)}`
      );
      return null;
    }

    const data: ChatCompletionResponse = await response.json();
    const content = data.choices?.[0]?.message?.content ?? null;

    if (!content) {
      console.error(`[AI Service] ${provider.name} returned empty choices`);
      return null;
    }

    console.log(
      `[AI Service] Completed via ${provider.name} in ${Date.now() - startTime}ms, model: ${provider.model}`
    );
    return content;
  } catch (error) {
    console.error(`[AI Service] ${provider.name} request failed:`, error);
    return null;
  }
}

class AIService {
  private getChain(): Provider[] {
    const chain = buildProviderChain();
    if (chain.length === 0) {
      console.warn('[AI Service] No AI provider configured, using local fallback');
    }
    return chain;
  }

  async chat(
    systemPrompt: string,
    userMessage: string,
    options?: {
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<string | null> {
    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ];
    return this.chatWithMessages(messages, options);
  }

  async chatWithHistory(
    systemPrompt: string,
    history: Array<{ role: 'user' | 'assistant'; content: string }>,
    options?: {
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<string | null> {
    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      ...history.map((msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
    ];
    return this.chatWithMessages(messages, options);
  }

  private async chatWithMessages(
    messages: ChatMessage[],
    options?: { temperature?: number; maxTokens?: number }
  ): Promise<string | null> {
    const chain = this.getChain();

    for (const provider of chain) {
      const result = await callProvider(provider, messages, options);
      if (result) return result;
      console.warn(
        `[AI Service] Falling back to next provider after ${provider.name} failed`
      );
    }

    return null;
  }
}

export const aiService = new AIService();
