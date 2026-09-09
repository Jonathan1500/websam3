import { NextResponse } from 'next/server';
import { z } from 'zod';
import { createClient } from '@/lib/supabase/server';
import { aiEngine } from '@/ai/engine';
import type { Message } from '@/types';

const ChatRequestSchema = z.object({
  message: z.string().min(1).max(5000),
  conversation_id: z.string().uuid().optional(),
  session_id: z.string().optional(),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validationResult = ChatRequestSchema.safeParse(body);

    if (!validationResult.success) {
      return NextResponse.json(
        { error: 'Invalid request', details: validationResult.error.flatten() },
        { status: 400 }
      );
    }

    const { message, conversation_id, session_id } = validationResult.data;
    const supabase = await createClient();

    let conversationId = conversation_id;
    let leadId: string | null = null;

    if (!conversationId) {
      const { data: lead, error: leadError } = await supabase
        .from('leads')
        .insert({
          session_id: session_id || null,
          source: 'ai_chat',
          status: 'new',
        })
        .select('id')
        .single();

      if (leadError) {
        console.error('[Chat API] Failed to create lead:', leadError);
        return NextResponse.json(
          { error: 'Failed to create conversation' },
          { status: 500 }
        );
      }

      leadId = lead.id;

      const { data: conversation, error: convError } = await supabase
        .from('conversations')
        .insert({
          lead_id: leadId,
          status: 'active',
          channel: 'web',
        })
        .select('id')
        .single();

      if (convError) {
        console.error('[Chat API] Failed to create conversation:', convError);
        return NextResponse.json(
          { error: 'Failed to create conversation' },
          { status: 500 }
        );
      }

      conversationId = conversation.id;
    }

    await supabase.from('messages').insert({
      conversation_id: conversationId,
      role: 'user',
      content: message,
    });

    const intent = await aiEngine.analyzeIntent(message);

    let conversationHistory: string[] = [];
    if (conversationId) {
      const { data: messages } = await supabase
        .from('messages')
        .select('role, content')
        .eq('conversation_id', conversationId)
        .order('created_at', { ascending: true });

      if (messages) {
        conversationHistory = messages.map(
          (m: Pick<Message, 'role' | 'content'>) => `${m.role}: ${m.content}`
        );
      }
    }

    let projectType: string | undefined;
    if (
      intent.intent === 'quote_request' ||
      intent.intent === 'project_discussion'
    ) {
      const requirements = await aiEngine.extractRequirements(
        conversationHistory,
        'web_app'
      );
      projectType = requirements.project_type;
    }

    const response = await aiEngine.generateResponse({
      projectType,
      conversationHistory,
    });

    await supabase.from('messages').insert({
      conversation_id: conversationId,
      role: 'assistant',
      content: response,
    });

    let extractedData: Record<string, unknown> | null = null;
    if (
      intent.intent === 'quote_request' ||
      intent.intent === 'project_discussion'
    ) {
      extractedData = await aiEngine.extractRequirements(
        [...conversationHistory, `User: ${message}`, `Assistant: ${response}`],
        projectType || 'web_app'
      );
    }

    return NextResponse.json({
      response,
      intent,
      conversation_id: conversationId,
      lead_id: leadId,
      extracted_data: extractedData,
    });
  } catch (error) {
    console.error('[Chat API] Error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}
