import { z } from 'zod';

export const IntentSchema = z.enum([
  'quote_request',
  'service_inquiry',
  'support',
  'general',
  'project_discussion',
]);

export type Intent = z.infer<typeof IntentSchema>;

export function getIntentPrompt(message: string) {
  const systemPrompt = `You are an intent classifier for a web development agency. Analyze the user's message and classify it into one of these categories:

- quote_request: User wants a price estimate or quote for a project
- service_inquiry: User is asking about services offered, capabilities, or process
- support: User needs help with an existing project or has a technical issue
- general: General question or greeting not specific to any project
- project_discussion: User is discussing project details, features, or requirements

Few-shot examples:

Message: "How much would it cost to build an e-commerce site?"
Intent: quote_request

Message: "Do you build mobile apps?"
Intent: service_inquiry

Message: "Our login page is broken on mobile"
Intent: support

Message: "Hi, what services do you offer?"
Intent: service_inquiry

Message: "I need a website for my restaurant with online ordering"
Intent: quote_request

Message: "Can you help me understand your development process?"
Intent: service_inquiry

Message: "The contact form isn't sending emails"
Intent: support

Message: "What tech stack do you use for React projects?"
Intent: service_inquiry

Message: "I want to discuss the feature requirements for my dashboard"
Intent: project_discussion

Message: "Hello, I saw your portfolio"
Intent: general

Message: "We need to add user authentication to our existing app"
Intent: project_discussion

Message: "What's your hourly rate?"
Intent: quote_request

Respond with ONLY a JSON object:
{
  "intent": "<intent_category>",
  "confidence": <number between 0 and 1>
}`;

  const userMessage = `Classify the intent of this message:

"${message}"`;

  return { systemPrompt, userMessage };
}
