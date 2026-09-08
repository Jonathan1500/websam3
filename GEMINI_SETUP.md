# Google Gemini Setup (Gratis)

Guia para configurar Google Gemini como proveedor de IA.

---

## 1. Obtener API Key (2 minutos)

1. Ve a https://aistudio.google.com/apikey
2. Inicia sesion con tu cuenta Google
3. Haz clic en **"Create API Key"**
4. Selecciona o crea un proyecto de Google Cloud
5. Copia la API key generada

**No se necesita tarjeta de credito.**

---

## 2. Configurar en el proyecto

Abre `.env.local` y agrega:

```
AI_API_KEY=AIzaSy... (tu key aqui)
AI_MODEL=gemini-2.5-flash
```

---

## 3. Modelos disponibles (gratis)

| Modelo | Velocidad | Calidad | Limite diario |
|--------|-----------|---------|---------------|
| `gemini-2.5-flash` | Rapido | Buena | 250 requests |
| `gemini-2.5-flash-lite` | Muy rapido | Acceptable | 1000 requests |
| `gemini-2.5-pro` | Lento | Excelente | 100 requests |

**Recomendado:** `gemini-2.5-flash` (mejor balance)

---

## 4. Limites del tier gratis

- **Requests por minuto (RPM):** 10
- **Requests por dia (RPD):** 250
- **Tokens por minuto (TPM):** 250,000
- **Contexto maximo:** 1,000,000 tokens
- **Sin tarjeta de credito**
- **Sin expiracion**

---

## 5. Para produccion (Vercel)

En el dashboard de Vercel, ve a **Settings > Environment Variables** y agrega:

```
AI_API_KEY=tu_api_key
AI_MODEL=gemini-2.5-flash
```

---

## 6. Verificar que funciona

Ejecuta el proyecto:

```bash
npm run dev
```

Ve a http://localhost:3000/cotizar y completa el formulario. El sistema usara Gemini para analizar tu proyecto.

Tambien puedes probar el endpoint de chat:

```bash
curl -X POST http://localhost:3000/api/ai/chat \
  -H "Content-Type: application/json" \
  -d '{"message": "Necesito una tienda online con WordPress"}'
```

---

## 7. Fallback si Gemini falla

El sistema tiene fallbacks integrados. Si Gemini no responde o falla:

- **Deteccion de intencion:** usa keyword matching
- **Analisis de proyecto:** usa reglas basadas en features
- **Respuestas del asistente:** usa respuestas predefinidas

El sistema **nunca se rompe** por falta de IA.

---

## 8. Alternativas gratis

Si Gemini no te funciona, cambia en `.env.local`:

### Groq (mas rapido)
```
AI_API_URL=https://api.groq.com/openai/v1/chat/completions
AI_API_KEY=tu_groq_key
AI_MODEL=llama-3.3-70b-versatile
```
Obtener key: https://console.groq.com

### Mistral
```
AI_API_URL=https://api.mistral.ai/v1/chat/completions
AI_API_KEY=tu_mistral_key
AI_MODEL=mistral-small-latest
```
Obtener key: https://console.mistral.ai

### OpenRouter (varios modelos)
```
AI_API_URL=https://openrouter.ai/api/v1/chat/completions
AI_API_KEY=tu_openrouter_key
AI_MODEL=google/gemini-2.0-flash:free
```
Obtener key: https://openrouter.ai

Todos usan el mismo formato OpenAI-compatible, asi que funcionan sin cambios en el codigo.

---

## 9. Monitoreo

Los logs de la IA se muestran en la consola del servidor:

```
[AI Service] Completed in 1234ms, model: gemini-2.5-flash
[AI Engine] Intent analysis: quote_request (0.85)
```

En produccion, revisa los logs de Vercel en **Deployments > Logs**.
