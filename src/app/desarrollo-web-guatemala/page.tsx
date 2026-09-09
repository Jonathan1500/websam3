import type { Metadata } from "next";
import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FAQSection, FAQJsonLd } from "@/components/shared/faq-section";
import {
  ArrowRight,
  Settings,
  Server,
  Layers,
  Brain,
  Workflow,
  MapPin,
  Users,
  Zap,
} from "lucide-react";

export const metadata: Metadata = {
  title: "Desarrollo Web en Guatemala",
  description:
    "Desarrollador web Full Stack en Guatemala especializado en WordPress, Laravel, Next.js, inteligencia artificial y automatización.",
  alternates: {
    canonical: "https://websam3.vercel.app/desarrollo-web-guatemala",
  },
  openGraph: {
    title: "Desarrollo Web en Guatemala | SamDevGT",
    description:
      "Desarrollador web Full Stack en Guatemala especializado en WordPress, Laravel, Next.js, inteligencia artificial y automatización.",
  },
};

const services = [
  {
    icon: Settings,
    title: "WordPress y WooCommerce",
    description:
      "Sitios corporativos, tiendas online, plugins personalizados y temas a medida. Optimizados para SEO, rendimiento y seguridad.",
  },
  {
    icon: Server,
    title: "Laravel",
    description:
      "Aplicaciones empresariales, CRMs, ERPs, APIs RESTful y sistemas de gestión a medida con arquitectura robusta y escalable.",
  },
  {
    icon: Layers,
    title: "Next.js y React",
    description:
      "Aplicaciones web modernas con SSR, TypeScript, Tailwind CSS. SaaS platforms, dashboards interactivos y SPAs de alto rendimiento.",
  },
  {
    icon: Brain,
    title: "Inteligencia Artificial",
    description:
      "Chatbots, asistentes virtuales, análisis de documentos, RAG, generación de contenido y automatización con IA generativa.",
  },
  {
    icon: Workflow,
    title: "Automatización",
    description:
      "Workflows automatizados, captura y calificación de leads, notificaciones inteligentes e integraciones entre plataformas.",
  },
];

const clientTypes = [
  {
    icon: Users,
    title: "Startups",
    description:
      "MVPs y plataformas SaaS que necesitan escalar rápidamente con presuposito controlado. Arquitectura serverless, deployment automático.",
  },
  {
    icon: Zap,
    title: "PyMEs",
    description:
      "Negocios que quieren profesionalizar sus procesos con sistemas de gestión, tiendas online e integraciones que ahorran tiempo.",
  },
  {
    icon: MapPin,
    title: "Empresas locales en Guatemala",
    description:
      "Compañías que necesitan un desarrollador cercano, que entienda el mercado local, la logística y los métodos de pago guatemaltecos.",
  },
];

const processSteps = [
  {
    num: "01",
    title: "Discovery",
    description:
      "Conversamos sobre tu negocio, objetivos y requisitos. Definimos el alcance, el cronograma y el presupuesto antes de escribir una sola línea de código.",
  },
  {
    num: "02",
    title: "Diseño y Arquitectura",
    description:
      "Diseño la interfaz de usuario, la experiencia de navegación y la arquitectura técnica. Cada decisión se alinea con tus objetivos de negocio.",
  },
  {
    num: "03",
    title: "Desarrollo",
    description:
      "Construyo el proyecto con las mejores prácticas: código limpio, versionado con Git, testing automatizado y documentación técnica.",
  },
  {
    num: "04",
    title: "Testing y QA",
    description:
      "Pruebas funcionales, de rendimiento, seguridad y compatibilidad entre dispositivos y navegadores. Todo se prueba antes de lanzar.",
  },
  {
    num: "05",
    title: "Despliegue",
    description:
      "Lanzo el proyecto a producción con monitoreo, backups y configuración de CDN. Tu sitio queda rápido, seguro y disponible.",
  },
  {
    num: "06",
    title: "Soporte Continuo",
    description:
      "Después del lanzamiento, brindo soporte técnico, actualizaciones de seguridad y mejoras continuas basadas en datos de uso.",
  },
];

const technologies = [
  { name: "WordPress", category: "CMS" },
  { name: "Laravel", category: "Backend" },
  { name: "Next.js", category: "Fullstack" },
  { name: "React", category: "Frontend" },
  { name: "TypeScript", category: "Lenguaje" },
  { name: "PHP", category: "Backend" },
  { name: "Python", category: "Backend / IA" },
  { name: "Node.js", category: "Backend" },
  { name: "PostgreSQL", category: "Base de datos" },
  { name: "MySQL", category: "Base de datos" },
  { name: "Supabase", category: "Backend as a Service" },
  { name: "Tailwind CSS", category: "Estilos" },
  { name: "OpenAI API", category: "IA" },
  { name: "Stripe", category: "Pagos" },
  { name: "Vercel", category: "Hosting" },
  { name: "Docker", category: "DevOps" },
];

const faqItems = [
  {
    question: "¿Cuánto cuesta crear una página web en Guatemala?",
    answer:
      "El costo depende del tipo de proyecto. Un sitio WordPress básico para una empresa local puede empezar desde Q5,000-15,000. Una plataforma SaaS o sistema empresarial con Laravel/Next.js puede ir desde Q30,000+. Cada proyecto se cotiza según sus requisitos específicos. Solicita una cotización gratuita en /cotizar para obtener un precio preciso.",
  },
  {
    question: "¿Cuánto tiempo toma desarrollar un sitio web?",
    answer:
      "Un sitio WordPress corporativo: 2-4 semanas. Una tienda WooCommerce: 3-6 semanas. Un sistema Laravel o plataforma Next.js: 6-16 semanas dependiendo de la complejidad. Proyectos con inteligencia artificial o automatización: 4-10 semanas. El tiempo exacto se define en la fase de Discovery.",
  },
  {
    question: "¿Trabajas con empresas fuera de Guatemala?",
    answer:
      "Sí. Aunque estoy basado en Guatemala, trabajo con clientes de toda Latinoamérica y Estados Unidos. La comunicación se realiza por videollamadas, WhatsApp y email. El trabajo remoto es mi modo estándar de operación.",
  },
  {
    question: "¿Qué tecnologías recomiendas para una empresa en Guatemala?",
    answer:
      "WordPress para sitios de presencia corporativa y blogs. WooCommerce si necesitas tienda online. Laravel para sistemas de gestión empresarial a medida. Next.js para aplicaciones SaaS y dashboards interactivos. La elección depende de tus requisitos, presupuesto y plan de escalamiento.",
  },
  {
    question: "¿Ofreces soporte después del lanzamiento?",
    answer:
      "Sí. Ofrezco planes de soporte que incluyen actualizaciones de seguridad, monitoreo de uptime, backups, corrección de bugs y mejoras menores. Los planes se personalizan según las necesidades de cada proyecto.",
  },
  {
    question: "¿Puedes integrar inteligencia artificial en mi negocio?",
    answer:
      "Sí. Integro IA generativa (OpenAI, Claude) para chatbots, análisis de documentos, generación de contenido, calificación de leads y automatización de procesos. Primero analizo tu caso de uso, luego implemento una solución que genere valor medible. Empiezo con un prototipo para validar antes de escalar.",
  },
  {
    question: "¿Cómo es el proceso de trabajo?",
    answer:
      "Empiezo con una reunión de Discovery para entender tu negocio. Luego presento una propuesta técnica con alcance, cronograma y presupuesto. El desarrollo se realiza en sprints con entregas parciales para que veas progreso real. Todo se versiona en Git y se prueba antes de cada entrega.",
  },
  {
    question: "¿Trabajas con hosting local o en la nube?",
    answer:
      "Recomiendo hosting en la nube (Vercel para Next.js, servidores AWS/DigitalOcean para Laravel, WP Engine o Cloudways para WordPress). Para proyectos que requieren cumplimiento de datos locales, puedo configurar servidores dentro de Guatemala. La decisión depende de tus requisitos de rendimiento y cumplimiento.",
  },
];

export default function DesarrolloWebGuatemalaPage() {
  return (
    <>
      <FAQJsonLd items={faqItems} />
      <Navbar />
      <main className="flex-1">
        <section className="pt-24 pb-16">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <Badge variant="outline" className="mb-4 text-xs font-mono">
              DESARROLLO WEB EN GUATEMALA
            </Badge>
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight mb-6">
              Desarrollador Web Full Stack en Guatemala
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto leading-relaxed">
              Soy Samuel, desarrollador web Full Stack con experiencia en{" "}
              <strong>WordPress</strong>, <strong>Laravel</strong>,{" "}
              <strong>Next.js</strong>, <strong>inteligencia artificial</strong> y{" "}
              <strong>automatización de procesos</strong>. Construyo software
              que resuelve problemas reales para negocios en Guatemala y
              Latinoamérica.
            </p>
          </div>
        </section>

        <section className="pb-20 lg:pb-32">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {services.map((service) => (
                <Card key={service.title}>
                  <CardContent className="p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary mb-4">
                      <service.icon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <h2 className="text-lg font-semibold mb-2">
                      {service.title}
                    </h2>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {service.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-secondary/30">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <p className="text-xs font-mono text-muted-foreground tracking-widest mb-2">
                CLIENTES
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">
                Tipos de clientes que atiendo
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Trabajo con negocios de todos los tamaños que necesitan
                soluciones de software a medida.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {clientTypes.map((client) => (
                <Card key={client.title}>
                  <CardContent className="p-6">
                    <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-secondary mb-4">
                      <client.icon className="h-5 w-5 text-muted-foreground" />
                    </div>
                    <h3 className="font-semibold mb-2">{client.title}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {client.description}
                    </p>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 lg:py-32">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <p className="text-xs font-mono text-muted-foreground tracking-widest mb-2">
                PROCESO
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">
                Cómo trabajo en cada proyecto
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Un proceso claro y transparente que te mantiene informado en
                cada etapa.
              </p>
            </div>

            <div className="max-w-3xl mx-auto">
              {processSteps.map((step, i) => (
                <div key={step.num} className="flex gap-6 group">
                  <div className="flex flex-col items-center">
                    <div className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-border bg-card text-xs font-mono font-bold group-hover:border-primary group-hover:bg-primary group-hover:text-primary-foreground transition-all duration-300">
                      {step.num}
                    </div>
                    {i < processSteps.length - 1 && (
                      <div className="w-px flex-1 bg-border my-2" />
                    )}
                  </div>
                  <div className="pb-10">
                    <h3 className="text-lg font-semibold font-mono mb-1">
                      {step.title}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      {step.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 bg-secondary/30">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <p className="text-xs font-mono text-muted-foreground tracking-widest mb-2">
                TECNOLOGÍAS
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">
                Stack tecnológico
              </h2>
              <p className="text-muted-foreground max-w-xl mx-auto">
                Elijo la tecnología adecuada para cada proyecto. Nunca forzo
                una herramienta que no se ajuste a tus necesidades.
              </p>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
              {technologies.map((tech) => (
                <div
                  key={tech.name}
                  className="flex flex-col items-center justify-center p-4 rounded-xl border border-border bg-card hover:border-primary/20 transition-all"
                >
                  <span className="font-mono text-sm font-medium">
                    {tech.name}
                  </span>
                  <span className="text-xs text-muted-foreground mt-1">
                    {tech.category}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="py-20 lg:py-32">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <p className="text-xs font-mono text-muted-foreground tracking-widest mb-2">
                POR QUÉ UN DESARROLLADOR LOCAL
              </p>
              <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">
                Ventajas de contratar un desarrollador en Guatemala
              </h2>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-2">Zona horaria compatible</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Comunicación en horario laboral guatemalteco. Sin esperas
                    de 8-12 horas para respuestas. Reuniones en vivo cuando las
                    necesitas.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-2">Conocimiento del mercado local</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Entiendo los métodos de pago guatemaltecos, la logística
                    local, las plataformas de facturación electrónica y las
                    necesidades reales de los negocios locales.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-2">Comunicación directa</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    Hablo español nativo. Sin barreras idiomáticas. Explico
                    decisiones técnicas en términos claros para que tomes
                    decisiones informadas.
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardContent className="p-6">
                  <h3 className="font-semibold mb-2">Compromiso a largo plazo</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    No soy una agencia que desaparece después del lanzamiento.
                    Ofrezco soporte continuo, actualizaciones y mejoras para que
                    tu proyecto evolucione con tu negocio.
                  </p>
                </CardContent>
              </Card>
            </div>
          </div>
        </section>

        <section className="py-20 bg-secondary/30">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <FAQSection
              title="Preguntas frecuentes"
              subtitle="FAQ"
              items={faqItems}
            />
          </div>
        </section>

        <section className="py-20 lg:py-32">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight mb-4">
              ¿Listo para empezar tu proyecto?
            </h2>
            <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
              Cuéntame sobre tu proyecto y te responderé con una propuesta
              técnica detallada en menos de 48 horas.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Button size="lg" asChild>
                <Link href="/cotizar">
                  Solicitar cotización
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link href="/servicios">Ver servicios</Link>
              </Button>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
