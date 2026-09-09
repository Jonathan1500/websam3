import type { Metadata } from "next";
import { ArticleLayout } from "@/components/shared/article-layout";
import { pageMetadata } from "@/lib/seo";

export const metadata: Metadata = pageMetadata({
  title: "WooCommerce personalizado",
  description:
    "Guía completa de WooCommerce personalizado: APIs, pasarelas de pago, gestión de inventario, rendimiento y personalizaciones avanzadas.",
  path: "/knowledge/woocommerce",
  keywords: ["WooCommerce", "tiendas en línea", "pasarelas de pago", "e-commerce Guatemala"],
});

export default function WooCommerceKnowledgePage() {
  return (
    <ArticleLayout
      title="WooCommerce personalizado"
      description="WooCommerce es el plugin de e-commerce más popular del mundo. Pero la diferencia entre una tienda genérica y una tienda que vende está en las personalizaciones."
      breadcrumbs={[
        { label: "Knowledge Base", href: "/knowledge" },
        { label: "WooCommerce" },
      ]}
      badge="WOOCOMMERCE"
      ctaLabel="Solicitar cotización WooCommerce"
    >
      <h2>Qué es WooCommerce</h2>
      <p>
        WooCommerce es un plugin de código abierto para WordPress que transforma
        cualquier sitio web en una tienda en línea completa. Lanzado en 2011,
        actualmente alimenta más del 28% de todas las tiendas en línea del mundo.
        Proporciona funcionalidades esenciales de e-commerce: catálogos de
        productos, carrito de compras, pasarelas de pago, gestión de envíos,
        impuestos, y reportes de ventas.
      </p>
      <p>
        Su fortaleza principal es la flexibilidad. Al estar construido sobre
        WordPress, hereda todo el ecosistema de plugins, temas y herramientas
        del CMS. Pero su verdadero poder se desbloquea con las personalizaciones:
        es relativamente fácil crear una tienda básica, pero construir una
        tienda que se adapte exactamente a los flujos de negocio de cada empresa
        requiere experiencia técnica y conocimiento profundo de la arquitectura
        de WooCommerce.
      </p>

      <h2>Personalizaciones avanzadas</h2>
      <p>
        Las personalizaciones más comunes que implemento incluyen: precios
        dinámicos basados en cantidad, ubicación o segmento de cliente;
        configuraciones de productos variables con reglas de precios complejas;
        campos personalizados en productos y pedidos; flujos de checkout
        optimizados que reducen la tasa de abandono del carrito; sistemas de
        cupones y descuentos con reglas específicas del negocio; y programas
        de puntos y recompensas que fomentan la recompra.
      </p>
      <p>
        También desarrollo funcionalidades como comparadores de productos,
        listas de deseos, recomendaciones personalizadas basadas en historial
        de compras, sistemas de reseñas verificadas, y herramientas de gestión
        de contenido que permiten al equipo de marketing crear landing pages
        de productos sin tocar código.
      </p>

      <h2>APIs de WooCommerce</h2>
      <p>
        WooCommerce expone una API REST completa que permite interactuar con
        la tienda desde sistemas externos. Esto es fundamental para integrar
        WooCommerce con ERPs, sistemas de inventario, plataformas de marketing,
        y aplicaciones móviles. La API permite crear, leer, actualizar y
        eliminar productos, pedidos, clientes, cupones y configuraciones.
      </p>
      <p>
        También desarrollo webhooks personalizados que notifican sistemas
        externos cuando ocurren eventos en la tierra: nuevo pedido, cambio
        de estado de envío, actualización de inventario, o registro de
        nuevo cliente. Estas integraciones eliminan la necesidad de
        sincronización manual entre sistemas y reducen significativamente
        los errores de datos.
      </p>

      <h2>Pasarelas de pago</h2>
      <p>
        La integración con pasarelas de pago es una de las áreas más críticas
        en e-commerce. Implemento integraciones con múltiples pasarelas,
        adaptándome a las necesidades de cada mercado: tarjetas de crédito
        y débito, transferencias bancarias, pagos móviles, contra reembolso,
        y soluciones de pago diferido. Cada integración incluye manejo
        seguro de datos de tarjetas (PCI DSS compliance), reintentos
        automáticos en caso de fallo, conciliación automática de pagos, y
        notificaciones en tiempo real del estado del pago.
      </p>

      <h2>Gestión de inventario</h2>
      <p>
        El control de inventario es esencial para cualquier tienda en línea.
        Implemento sistemas de gestión de inventario que van más allá del
        stock básico: alertas de stock bajo, reservas de productos durante
        el checkout, sincronización en tiempo real entre múltiples canales
        de venta (tienda online + marketplace + tienda física), gestión de
        lotes y fechas de vencimiento, y reportes de rotación de inventario.
        Para tiendas con múltiples almacenes, desarrollo sistemas de
        asignación automática de inventario basados en ubicación del cliente
        y disponibilidad.
      </p>

      <h2>Rendimiento</h2>
      <p>
        El rendimiento es crítico en e-commerce: cada segundo de carga
        adicional reduce las conversiones entre un 7% y un 10%. Optimizo
        tiendas WooCommerce con: caché a nivel de página y objeto, optimización
        de consultas a base de datos, carga lazy de imágenes y componentes,
        CDN para assets estáticos, y configuración de hosting optimizada.
        También implemento monitoreo de rendimiento que detecta cuellos de
        botella automáticamente y sugiere mejoras. El resultado son tiendas
        que cargan en menos de 2 segundos y scoreean más de 90 en Lighthouse.
      </p>
    </ArticleLayout>
  );
}
