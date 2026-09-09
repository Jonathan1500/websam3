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
  const systemPrompt = `Eres un clasificador de intenciones para una agencia de desarrollo web. Analiza el mensaje del usuario y clasificalo en una de estas categorias:

- quote_request: El usuario quiere un presupuesto o estimacion de precio para un proyecto
- service_inquiry: El usuario pregunta sobre servicios ofrecidos, capacidades o proceso
- support: El usuario necesita ayuda con un proyecto existente o tiene un problema tecnico
- general: Pregunta general o saludo no especifico de ningun proyecto
- project_discussion: El usuario esta discutiendo detalles del proyecto, caracteristicas o requisitos

Ejemplos:

Mensaje: "Cuanto costaria hacer un sitio de e-commerce?"
Intent: quote_request

Mensaje: "Hacen aplicaciones moviles?"
Intent: service_inquiry

Mensaje: "Necesito una pagina web para mi restaurante con pedidos en linea"
Intent: quote_request

Mensaje: "Hola, que servicios ofrecen?"
Intent: service_inquiry

Mensaje: "Pueden ayudarme a entender su proceso de desarrollo?"
Intent: service_inquiry

Mensaje: "El formulario de contacto no esta enviando correos"
Intent: support

Mensaje: "Que tecnologias usan para proyectos de React?"
Intent: service_inquiry

Mensaje: "Quiero discutir los requisitos de mi dashboard"
Intent: project_discussion

Mensaje: "Hola, vi su portafolio"
Intent: general

Mensaje: "Necesitamos agregar autenticacion de usuarios a nuestra app"
Intent: project_discussion

Mensaje: "Cual es su tarifa por hora?"
Intent: quote_request

Mensaje: "Necesito un presupuesto para mi pagina"
Intent: quote_request

Mensaje: "Que tipo de sitios web desarrollan?"
Intent: service_inquiry

Mensaje: "Tienen experiencia con Laravel?"
Intent: service_inquiry

Responde SOLO con un objeto JSON:
{
  "intent": "<categoria_de_intencion>",
  "confidence": <numero_entre_0_y_1>
}`;

  const userMessage = `Clasifica la intencion de este mensaje:

"${message}"

Responde SOLO con el objeto JSON.`;

  return { systemPrompt, userMessage };
}
