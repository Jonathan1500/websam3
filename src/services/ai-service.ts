const AI_API_URL =
  process.env.AI_API_URL || 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
const AI_API_KEY = process.env.AI_API_KEY || '';
const AI_MODEL = process.env.AI_MODEL || 'gemini-2.5-flash';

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

class AIService {
  private apiKey: string;
  private apiUrl: string;
  private model: string;

  constructor() {
    this.apiKey = AI_API_KEY;
    this.apiUrl = AI_API_URL;
    this.model = AI_MODEL;
  }

  private isConfigured(): boolean {
    return Boolean(this.apiKey && this.apiUrl);
  }

  async chat(
    systemPrompt: string,
    userMessage: string,
    options?: {
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<string | null> {
    if (!this.isConfigured()) {
      console.warn('[AI Service] API not configured, returning null');
      return null;
    }

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      { role: 'user', content: userMessage },
    ];

    try {
      const startTime = Date.now();

      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages,
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.maxTokens ?? 1000,
        }),
      });

      const elapsed = Date.now() - startTime;

      if (!response.ok) {
        const errorText = await response.text().catch(() => 'Unknown error');
        console.error(
          `[AI Service] API error ${response.status}: ${errorText}`
        );
        return null;
      }

      const data: ChatCompletionResponse = await response.json();

      console.log(
        `[AI Service] Completed in ${elapsed}ms, model: ${this.model}`
      );

      return data.choices?.[0]?.message?.content ?? null;
    } catch (error) {
      console.error('[AI Service] Request failed:', error);
      return null;
    }
  }

  async chatWithHistory(
    systemPrompt: string,
    history: Array<{ role: 'user' | 'assistant'; content: string }>,
    options?: {
      temperature?: number;
      maxTokens?: number;
    }
  ): Promise<string | null> {
    if (!this.isConfigured()) {
      return null;
    }

    const messages: ChatMessage[] = [
      { role: 'system', content: systemPrompt },
      ...history.map((msg) => ({
        role: msg.role as 'user' | 'assistant',
        content: msg.content,
      })),
    ];

    try {
      const response = await fetch(this.apiUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${this.apiKey}`,
        },
        body: JSON.stringify({
          model: this.model,
          messages,
          temperature: options?.temperature ?? 0.7,
          max_tokens: options?.maxTokens ?? 1000,
        }),
      });

      if (!response.ok) {
        console.error(`[AI Service] API error: ${response.status}`);
        return null;
      }

      const data: ChatCompletionResponse = await response.json();
      return data.choices?.[0]?.message?.content ?? null;
    } catch (error) {
      console.error('[AI Service] Request failed:', error);
      return null;
    }
  }
}

export const aiService = new AIService();
