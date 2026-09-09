import type { Metadata } from "next";
import { ArticleLayout } from "@/components/shared/article-layout";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "Laravel para sistemas empresariales",
  description:
    "Descubre cómo Laravel construye sistemas empresariales robustos: arquitectura MVC, APIs RESTful, autenticación y escalabilidad.",
  path: "/knowledge/laravel",
  keywords: ["Laravel", "PHP", "APIs RESTful", "sistemas empresariales"],
});

export default function LaravelKnowledgePage() {
  return (
    <ArticleLayout
      title="Laravel para sistemas empresariales"
      description="Laravel es el framework PHP más utilizado para construir aplicaciones empresariales robustas, mantenibles y escalables."
      breadcrumbs={[
        { label: "Knowledge Base", href: "/knowledge" },
        { label: "Laravel" },
      ]}
      badge="LARAVEL"
      ctaLabel="Solicitar cotización Laravel"
    >
      <h2>Qué es Laravel</h2>
      <p>
        Laravel es un framework de aplicación web para PHP diseñado para
        desarrolladores que buscan una herramienta elegante y expresiva para
        construir aplicaciones complejas. Creado por Taylor Otwell en 2011,
        Laravel se ha convertido en el framework PHP más popular del mundo,
        con una comunidad activa y un ecosistema robusto que incluye herramientas
        como Laravel Forge, Vapor, Nova, y Filament.
      </p>
      <p>
        Lo que distingue a Laravel es su enfoque en la experiencia del
        desarrollador. Proporciona una sintaxis expresiva, convenciones claras
        y una arquitectura bien definida que permite construir aplicaciones
        complejas de manera rápida y mantenible. No es solo un framework — es
        un ecosistema completo para el desarrollo de software profesional.
      </p>

      <h2>Arquitectura MVC</h2>
      <p>
        Laravel implementa el patrón Modelo-Vista-Controlador (MVC) de manera
        rigurosa. El modelo representa los datos y la lógica de negocio,
        interactuando con la base de datos a través de Eloquent ORM. La vista
        maneja la presentación visual usando Blade, un motor de plantillas
        potente y seguro. El controlador orquesta la comunicación entre el
        modelo y la vista, procesando las peticiones del usuario y retornando
        las respuestas adecuadas.
      </p>
      <p>
        Esta separación de responsabilidades no es solo una convención — es una
        arquitectura que permite escalar tanto el código como el equipo. Cada
        componente puede desarrollarse, probarse y mantenerse de forma
        independiente, lo cual es fundamental en proyectos empresariales donde
        múltiples desarrolladores trabajan simultáneamente.
      </p>

      <h2>APIs RESTful</h2>
      <p>
        Laravel facilita la construcción de APIs RESTful robustas. Con Laravel
        Sanctum o Passport, la autenticación de APIs se implementa en minutos.
        El sistema de recursos de API permite definir estructuras de respuesta
        consistentes, mientras que lasRequests y Rules facilitan la validación
        de datos de entrada. Para APIs de alto rendimiento, Laravel permite
        construir endpoints que manejan miles de peticiones por segundo con
        tiempos de respuesta inferiores a los 100ms.
      </p>
      <p>
        Las APIs que construyo siguen estándares como JSON:API o OpenAPI,
        incluyen documentación automática, versionado, rate limiting, y
        están diseñadas para ser consumidas por múltiples clientes: aplicaciones
        móviles, frontends SPA, integraciones con sistemas de terceros y
        microservicios internos.
      </p>

      <h2>Autenticación y autorización</h2>
      <p>
        Laravel ofrece un sistema de autenticación completo que se puede
        configurar en minutos con Breeze o Jetstream. Pero la verdadera potencia
        está en el sistema de autorización: políticas, puertas, roles y
        permisos granulares que controlan exactamente qué puede hacer cada
        usuario en el sistema. Implemento sistemas de roles y permisos que van
        desde lo simple (admin/usuario) hasta estructuras jerárquicas complejas
        con permisos por módulo, acción y contexto.
      </p>

      <h2>Sistemas empresariales</h2>
      <p>
        Laravel es ideal para construir sistemas empresariales porque ofrece las
        herramientas necesarias para manejar la complejidad real de los negocios:
        colas de tareas para procesamiento asíncrono, programación de tareas
        con Horizon, notificaciones multi-canal, reportes exportables en
        múltiples formatos, auditoría de cambios, y integración con servicios
        externos. Sus clientes incluyen empresas como Apple, Tesla, y Netflix,
        lo que demuestra su capacidad para operar a escala.
      </p>
      <p>
        Los sistemas que construyo con Laravel incluyen: ERPs personalizados,
        plataformas de gestión de inventario, sistemas de facturación
        electrónica, portales de clientes, dashboards de analytics, y
        aplicaciones de gestión de flujos de trabajo. Cada sistema está diseñado
        para ser escalable, seguro y mantenible a largo plazo.
      </p>

      <h2>Cuándo usar Laravel</h2>
      <p>
        Laravel es la elección correcta cuando necesitas: una aplicación con
        lógica de negocio compleja, un sistema empresarial con múltiples módulos
        y roles, una API robusta que sirva a múltiples clientes, un panel de
        administración personalizado, o cualquier proyecto donde la seguridad,
        la mantenibilidad y la escalabilidad sean prioridades. No es ideal para
        sitios web estáticos simples o blogs básicos — para eso WordPress es
        más eficiente.
      </p>
    </ArticleLayout>
  );
}
