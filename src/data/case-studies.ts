export interface CaseStudy {
  slug: string;
  title: string;
  category: string;
  problem: string;
  solution: string;
  technologies: string[];
  features: string[];
  process: string[];
  result: string;
  image?: string;
}

export const caseStudies: CaseStudy[] = [
  {
    slug: "ecommerce-platform",
    title: "E-Commerce Platform",
    category: "wordpress",
    problem:
      "Un negocio de retail en Guatemala necesitaba transformar su operación física a un canal digital. No contaban con presencia online, procesaban pedidos por teléfono y WhatsApp, y no tenían visibilidad sobre su inventario en tiempo real. La competencia ya estaba vendiendo en línea y estaban perdiendo clientes.",
    solution:
      "Desarrollé una plataforma de e-commerce completa sobre WordPress + WooCommerce, con un diseño personalizado que reflejaba la identidad de marca. Se integró un sistema de gestión de inventario sincronizado con su sistema físico, pasarelas de pago locales e internacionales, y un panel de administración para que el equipo pudiera gestionar productos, pedidos y reportes sin conocimientos técnicos.",
    technologies: ["WordPress", "WooCommerce", "PHP", "MySQL", "JavaScript", "REST API"],
    features: [
      "Catálogo de productos con filtros avanzados y búsqueda",
      "Carrito de compras con persistencia de sesión",
      "Integración con pasarelas de pago locales e internacionales",
      "Sistema de gestión de inventario en tiempo real",
      "Panel de administración personalizado",
      "Reportes de ventas y rendimiento",
      "Diseño responsive optimizado para móvil",
      "SEO técnico con Schema markup para productos",
    ],
    process: [
      "Discovery: Reuniones con el equipo para entender el flujo de ventas, inventario y objetivos del negocio.",
      "Análisis: Evaluación de las necesidades técnicas, integraciones requeridas y alcance del proyecto.",
      "Diseño: Wireframes y diseño visual del frontend, incluyendo flujo de compra optimizado.",
      "Desarrollo: Implementación del tema personalizado, extensiones de WooCommerce y paneles de administración.",
      "Integraciones: Conexión con pasarelas de pago, sistemas de inventario y servicios de email.",
      "Testing: Pruebas funcionales, de rendimiento y de seguridad en múltiples dispositivos.",
      "Despliegue: Migración a producción con monitoreo de rendimiento y configuración de CDN.",
    ],
    result:
      "La tienda quedó operativa con más de 500 productos, procesando pedidos automáticamente las 24 horas. Los reportes de ventas permiten al equipo tomar decisiones basadas en datos. El tiempo de carga promedio es de 1.8 segundos y el sitio tiene un score de 92 en Lighthouse.",
  },
  {
    slug: "enterprise-crm",
    title: "Enterprise CRM",
    category: "laravel",
    problem:
      "Una empresa de servicios profesionales gestionaba sus clientes con hojas de cálculo y documentos compartidos. No existía un historial centralizado, los seguimientos se perdían, y el equipo de ventas no tenía métricas de rendimiento. Necesitaban un sistema que escalara con el crecimiento de la empresa.",
    solution:
      "Construí un CRM completo sobre Laravel con Vue.js, implementando roles y permisos granulares, dashboards interactivos con métricas en tiempo real, gestión dePipeline de ventas, automatización de tareas de seguimiento, y reportes exportables. La arquitectura modular permite agregar funcionalidades sin afectar el sistema existente.",
    technologies: ["Laravel", "Vue.js", "PostgreSQL", "Redis", "Tailwind CSS", "Chart.js"],
    features: [
      "Autenticación con roles y permisos por departamento",
      "Dashboard con métricas de ventas en tiempo real",
      "Gestión de contactos y empresas con historial completo",
      "Pipeline de ventas con etapas personalizables",
      "Automatización de tareas de seguimiento por email y notificaciones",
      "Reportes y exportación de datos en PDF y Excel",
      "API REST para integraciones con sistemas externos",
      "Auditoría de acciones con logs detallados",
    ],
    process: [
      "Discovery: Entrevistas con ventas, soporte y dirección para mapear flujos de trabajo actuales.",
      "Arquitectura: Diseño del modelo de datos, permisos y estructura de la API.",
      "Diseño UI/UX: Prototipos interactivos validados con los usuarios finales.",
      "Desarrollo backend: API REST, lógica de negocio, autenticación y permisos.",
      "Desarrollo frontend: Dashboard, formularios y componentes reutilizables con Vue.js.",
      "Integración: Conexión con email, calendarios y herramientas de ventas existentes.",
      "Despliegue: Infraestructura en servidor dedicado con monitoreo y backups automáticos.",
    ],
    result:
      "El sistema fue adoptado por más de 50 usuarios internos. Los tiempos de seguimiento se redujeron un 60%, y los reportes automatizados ahorran 8 horas semanales de trabajo manual. La tasa de conversión de leads aumentó un 35% en los primeros tres meses.",
  },
  {
    slug: "saas-dashboard",
    title: "SaaS Dashboard",
    category: "nextjs",
    problem:
      "Una startup de tecnología necesitaba una plataforma SaaS para gestionar suscripciones, ofrecer analytics en tiempo real a sus clientes y escalar rápidamente sin preocuparse por infraestructura. El MVP tenía que estar listo en semanas, no meses, con una arquitectura que soportara crecimiento.",
    solution:
      "Desarrollé la plataforma completa con Next.js y TypeScript, utilizando Supabase como backend (auth, base de datos y storage) y Stripe para la facturación. El sistema incluye un dashboard multi-tenant con analytics, notificaciones en tiempo real, y un sistema de roles que permite a cada cliente ver solo sus datos.",
    technologies: ["Next.js", "TypeScript", "Supabase", "Stripe", "Tailwind CSS", "Vercel"],
    features: [
      "Autenticación multi-tenant con roles y permisos",
      "Dashboard con analytics en tiempo real y gráficos interactivos",
      "Sistema de suscripciones con Stripe (planes, upgrades, facturación)",
      "Notificaciones en tiempo real con WebSockets",
      "Exportación de reportes en múltiples formatos",
      "API pública para integraciones de clientes",
      "Landing page optimizada para conversión",
      "Deployment automático en Vercel con preview por PR",
    ],
    process: [
      "Discovery: Definición del MVP, user stories y priorización de features.",
      "Arquitectura: Diseño del sistema multi-tenant, esquema de base de datos y flujo de autenticación.",
      "Diseño: UI/UX del dashboard, landing y flujo de onboarding de usuarios.",
      "Desarrollo: Implementación iterativa en sprints de 2 semanas.",
      "Integración: Conexión con Stripe, Supabase y servicios de email transaccional.",
      "Testing: Pruebas E2E, de rendimiento y de seguridad.",
      "Lanzamiento: Deploy en Vercel con monitoreo de errores y métricas de uso.",
    ],
    result:
      "La plataforma escaló a más de 1,000 usuarios activos en los primeros 6 meses. El tiempo de carga del dashboard es de 0.8 segundos. La tasa de retención se mantiene en 85% gracias a la experiencia de usuario optimizada. El costo de infraestructura se mantiene bajo gracias a la arquitectura serverless.",
  },
  {
    slug: "ai-document-analyzer",
    title: "AI Document Analyzer",
    category: "ai",
    problem:
      "Una firma legal procesaba cientos de documentos al mes de forma manual: contratos, demandas, correspondencia y expedientes. Cada documento requería lectura completa, extracción de datos clave y clasificación. El proceso consumía más de 40 horas semanales y era propenso a errores humanos.",
    solution:
      "Implementé un sistema de inteligencia artificial que utiliza modelos de lenguaje para procesar documentos automáticamente. El sistema extrae entidades relevantes (fechas, montos, partes involucradas), clasifica documentos por tipo y urgencia, genera resúmenes ejecutivos, y permite búsquedas semánticas en todo el corpus documental.",
    technologies: ["Python", "OpenAI API", "FastAPI", "React", "Pinecone", "PostgreSQL"],
    features: [
      "Extracción automática de entidades clave de documentos",
      "Clasificación inteligente por tipo, urgencia y categoría",
      "Generación de resúmenes ejecutivos con IA",
      "Búsqueda semántica en todo el corpus documental",
      "Interfaz web para visualizar resultados y exportar datos",
      "API para integración con sistemas de gestión documental existentes",
      "Historial de procesamiento con auditoría completa",
      "Soporte para múltiples formatos: PDF, Word, imágenes con OCR",
    ],
    process: [
      "Discovery: Análisis de los tipos de documentos, volumen y flujos de trabajo actuales.",
      "Prototipo: Desarrollo de un MVP con un tipo de documento para validar el enfoque.",
      "Entrenamiento: Fine-tuning de prompts y validación con el equipo legal.",
      "Desarrollo backend: API de procesamiento, pipeline de IA y almacenamiento.",
      "Desarrollo frontend: Interfaz para subir documentos, ver resultados y exportar.",
      "Integración: Conexión con el sistema de gestión documental existente.",
      "Optimización: Ajuste de costos, rendimiento y precisión del modelo.",
    ],
    result:
      "El tiempo de procesamiento se redujo de 40 horas semanales a menos de 5. La precisión de extracción de datos es del 94%, superando las expectativas iniciales. El equipo legal puede enfocarse en análisis estratégico en lugar de revisión manual. El ROI se alcanzó en el segundo mes de operación.",
  },
  {
    slug: "lead-automation",
    title: "Lead Automation",
    category: "automation",
    problem:
      "Un negocio de servicios profesionales recibía leads por múltiples canales (formulario web, WhatsApp, redes sociales, referidos) pero no tenía un sistema centralizado para capturarlos, calificarlos y dar seguimiento. Los leads se perdían por falta de respuesta rápida, y el equipo no sabía de dónde venían los mejores clientes.",
    solution:
      "Construí un sistema de automatización que centraliza la captura de leads desde todos los canales, utiliza IA para calificar y clasificar automáticamente cada lead según su potencial, y genera notificaciones instantáneas al equipo de ventas. El sistema también genera reportes de rendimiento por canal y automatiza mensajes de seguimiento iniciales.",
    technologies: ["Next.js", "Telegram Bot", "Supabase", "OpenAI", "Node.js", "Tailwind CSS"],
    features: [
      "Captura unificada desde múltiples canales (web, WhatsApp, email, API)",
      "Calificación automática de leads con IA",
      "Notificaciones en tiempo real por Telegram y email",
      "Dashboard con métricas de rendimiento por canal",
      "Automatización de mensajes de seguimiento iniciales",
      "Pipeline visual de estados del lead",
      "Reportes de conversión y ROI por canal de adquisición",
      "Integración con herramientas de email marketing",
    ],
    process: [
      "Discovery: Mapeo de todos los canales de captura y flujo actual de leads.",
      "Arquitectura: Diseño del sistema de captura, calificación y notificación.",
      "Desarrollo: Implementación del motor de captura, integraciones y dashboard.",
      "IA: Configuración del modelo de calificación y entrenamiento con datos históricos.",
      "Integraciones: Conexión con canales existentes y herramientas del equipo.",
      "Testing: Pruebas con leads reales del negocio para validar la calificación.",
      "Optimización: Ajuste de reglas de calificación y tiempos de respuesta.",
    ],
    result:
      "El tiempo de respuesta promedio se redujo de 24 horas a 5 minutos. La tasa de conversión de leads aumentó un 45% en el primer trimestre. El equipo identificó que el 70% de los leads de mayor valor provienen del formulario web, lo que permitió reasignar presupuesto de marketing de forma informada.",
  },
];

export function getCaseStudyBySlug(slug: string): CaseStudy | undefined {
  return caseStudies.find((cs) => cs.slug === slug);
}

export function getAllSlugs(): string[] {
  return caseStudies.map((cs) => cs.slug);
}
