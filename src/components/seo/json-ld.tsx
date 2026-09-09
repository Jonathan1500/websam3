import { siteUrl } from "@/lib/seo";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

/** Schema.org BreadcrumbList para páginas internas. */
export function BreadcrumbJsonLd({ items }: { items: BreadcrumbItem[] }) {
  const itemListElement = items.map((item, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: item.label,
    ...(item.href ? { item: `${siteUrl}${item.href}` } : {}),
  }));
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "BreadcrumbList",
          itemListElement,
        }),
      }}
    />
  );
}

interface WebPageJsonLdProps {
  title: string;
  description: string;
  path: string;
  breadcrumb?: BreadcrumbItem[];
}

/** Schema.org WebPage por página (complementa Person/WebSite del layout). */
export function WebPageJsonLd({
  title,
  description,
  path,
  breadcrumb,
}: WebPageJsonLdProps) {
  const url = `${siteUrl}${path}`;
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "WebPage",
            "@id": `${url}#webpage`,
            url,
            name: title,
            description,
            inLanguage: "es",
            isPartOf: { "@id": `${siteUrl}#website` },
            about: { "@id": `${siteUrl}#person` },
          }),
        }}
      />
      {breadcrumb && breadcrumb.length > 0 && (
        <BreadcrumbJsonLd items={breadcrumb} />
      )}
    </>
  );
}

interface ServiceJsonLdProps {
  name: string;
  description: string;
  path: string;
  serviceType: string;
}

/** Schema.org Service para páginas de servicios reales. */
export function ServiceJsonLd({
  name,
  description,
  path,
  serviceType,
}: ServiceJsonLdProps) {
  const url = `${siteUrl}${path}`;
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          "@type": "Service",
          "@id": `${url}#service`,
          url,
          name,
          description,
          serviceType,
          inLanguage: "es",
          provider: { "@id": `${siteUrl}#person` },
          areaServed: [
            { "@type": "Country", name: "Guatemala" },
            {
              "@type": "Place",
              name: "Remoto — atención mundial",
            },
          ],
        }),
      }}
    />
  );
}
