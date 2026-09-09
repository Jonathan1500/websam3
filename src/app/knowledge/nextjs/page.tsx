import type { Metadata } from "next";
import { ArticleLayout } from "@/components/shared/article-layout";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Next.js para aplicaciones web modernas",
  description:
    "Aprende cómo Next.js construye aplicaciones web modernas: SSR, SSG, App Router, TypeScript y rendimiento.",
  path: "/knowledge/nextjs",
  keywords: ["Next.js", "React", "SSR", "TypeScript"],
});

export default function NextjsKnowledgePage() {
  return (
    <ArticleLayout
      title="Next.js para aplicaciones web modernas"
      description="Next.js es el framework de React para producción. Combina el mejor rendimiento con la mejor experiencia de desarrollo."
      breadcrumbs={[
        { label: "Knowledge Base", href: "/knowledge" },
        { label: "Next.js" },
      ]}
      badge="NEXT.JS"
      ctaLabel="Solicitar cotización Next.js"
    >
      <h2>Qué es Next.js</h2>
      <p>
        Next.js es un framework de React creado por Vercel que agrega
        funcionalidades de renderizado del lado del servidor (SSR), generación
        estática (SSG), enrutamiento basado en archivos, y optimizaciones
        de rendimiento automáticas. Es el framework de React recomendado para
        producción, utilizado por empresas como TikTok, Twitch, Hulu y Nike.
      </p>
      <p>
        A diferencia de una aplicación React tradicional que se renderiza
        completamente en el cliente, Next.js decide en qué momento renderizar
        cada página: en el servidor, en build time, o en el cliente. Esta
        flexibilidad permite construir aplicaciones que son simultáneamente
        rápidas para el usuario y optimizadas para motores de búsqueda.
      </p>

      <h2>SSR vs SSG</h2>
      <p>
        <strong>Server-Side Rendering (SSR)</strong> genera el HTML de cada
        página en el servidor cada vez que un usuario la solicita. Es ideal
        para contenido que cambia frecuentemente o que depende de datos del
        usuario: dashboards personalizados, feeds de contenido, o páginas
        con información en tiempo real.
      </p>
      <p>
        <strong>Static Site Generation (SSG)</strong> genera el HTML en el
        momento del build, creando archivos estáticos que se sirven desde
        una CDN. Es perfecto para contenido que no cambia frecuentemente:
        landing pages, documentación, blogs, y páginas de productos. El
        resultado es un tiempo de carga prácticamente instantáneo.
      </p>
      <p>
        Next.js también ofrece <strong>Incremental Static Regeneration
        (ISR)</strong>, que combina lo mejor de ambos mundos: genera páginas
        estáticamente pero las regenera en intervalos configurables,
        manteniendo el rendimiento de SSG con la frescura de SSR.
      </p>

      <h2>App Router</h2>
      <p>
        El App Router es el sistema de enrutamiento moderno de Next.js, basado
        en el sistema de archivos de la carpeta <code>app/</code>. Cada carpeta
        representa una ruta, y cada archivo <code>page.tsx</code> define el
        componente de esa ruta. Esto elimina la necesidad de configurar rutas
        manualmente y hace que la estructura del proyecto sea intuitiva.
      </p>
      <p>
        El App Router introduce conceptos como layouts (que persisten entre
        navegaciones), loading states (skeletons automáticos), error boundaries
        (páginas de error personalizadas), y server components (componentes
        que se ejecutan exclusivamente en el servidor). Estos patrones
        simplifican la arquitectura de la aplicación y mejoran la experiencia
        del usuario.
      </p>

      <h2>TypeScript</h2>
      <p>
        Next.js tiene soporte de primera clase para TypeScript. La
        configuración es automática: solo necesitas crear un archivo
        <code>tsconfig.json</code> y Next.js se encarga del resto. Esto incluye
        tipado de rutas, props de componentes, respuestas de API, y
        configuración del proyecto. TypeScript no es opcional en mis proyectos —
        es un requisito que mejora la calidad del código, reduce bugs, y hace
        que el desarrollo sea más rápido a largo plazo.
      </p>

      <h2>Rendimiento</h2>
      <p>
        Next.js incluye optimizaciones de rendimiento que mejoran automáticamente
        la experiencia del usuario: optimización de imágenes con el componente
        <code>Image</code> que genera imágenes responsive con lazy loading
        automático, optimización de fuentes para evitar layout shifts, minificación
        y bundling de scripts, pre-fetching de rutas para navegación instantánea,
        y soporte nativo para Streaming que permite mostrar contenido progresivamente
        mientras se carga.
      </p>
      <p>
        En mis proyectos, estas optimizaciones se combinan con buenas prácticas
        como code splitting, lazy loading de componentes, optimización de
        bundle size, y monitoreo de Core Web Vitals. El resultado son
        aplicaciones que consistently scoreean más de 90 en Lighthouse
        tanto en rendimiento como en accesibilidad.
      </p>

      <h2>Cuándo usar Next.js</h2>
      <p>
        Next.js es ideal para: aplicaciones web que necesitan SEO robusto,
        landing pages y sitios de marketing que deben ser rápidos, dashboards
        y paneles de administración con datos dinámicos, e-commerce donde
        el rendimiento impacta directamente en conversiones, y cualquier
        aplicación donde la experiencia del usuario sea crítica. Es menos
        adecuado para aplicaciones internas donde el SEO no importa o para
        prototipos rápidos donde la simplicidad de Create React App es
        suficiente.
      </p>
    </ArticleLayout>
  );
}
