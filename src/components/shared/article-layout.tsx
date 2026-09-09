import Link from "next/link";
import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface ArticleLayoutProps {
  title: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
  badge?: string;
  children: React.ReactNode;
  ctaTitle?: string;
  ctaDescription?: string;
  ctaHref?: string;
  ctaLabel?: string;
}

function ArticleContent({ children }: { children: React.ReactNode }) {
  return (
    <div
      className={cn(
        "space-y-6 text-foreground",
        "[&>h2]:text-2xl [&>h2]:font-bold [&>h2]:tracking-tight [&>h2]:mt-12 [&>h2]:mb-4 [&>h2]:first:mt-0",
        "[&>h3]:text-xl [&>h3]:font-semibold [&>h3]:tracking-tight [&>h3]:mt-8 [&>h3]:mb-3",
        "[&>p]:text-muted-foreground [&>p]:leading-relaxed",
        "[&>ul]:space-y-2 [&>ul]:list-disc [&>ul]:pl-6 [&>ul]:text-muted-foreground",
        "[&>li]:leading-relaxed",
        "[&>strong]:text-foreground [&>strong]:font-semibold",
        "[&>code]:text-primary [&>code]:bg-secondary [&>code]:px-1.5 [&>code]:py-0.5 [&>code]:rounded [&>code]:text-sm [&>code]:font-mono"
      )}
    >
      {children}
    </div>
  );
}

interface ArticleLayoutProps {
  title: string;
  description: string;
  breadcrumbs: BreadcrumbItem[];
  badge?: string;
  children: React.ReactNode;
  ctaTitle?: string;
  ctaDescription?: string;
  ctaHref?: string;
  ctaLabel?: string;
}

export function ArticleLayout({
  title,
  description,
  breadcrumbs,
  badge = "KNOWLEDGE BASE",
  children,
  ctaTitle = "¿Necesitas una solución personalizada?",
  ctaDescription = "Cada proyecto es único. Cuéntame tus necesidades y te ofreceré la mejor solución técnica.",
  ctaHref = "/cotizar",
  ctaLabel = "Solicitar cotización",
}: ArticleLayoutProps) {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <article className="pt-24 pb-16">
          <header className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
            <nav aria-label="Breadcrumb" className="mb-8">
              <ol className="flex items-center gap-1.5 text-sm text-muted-foreground">
                {breadcrumbs.map((item, index) => (
                  <li key={index} className="flex items-center gap-1.5">
                    {index > 0 && <ChevronRight className="h-3 w-3" />}
                    {item.href ? (
                      <Link href={item.href} className="hover:text-foreground transition-colors">
                        {item.label}
                      </Link>
                    ) : (
                      <span className="text-foreground font-medium">{item.label}</span>
                    )}
                  </li>
                ))}
              </ol>
            </nav>

            <Badge variant="outline" className="mb-4 text-xs font-mono">
              {badge}
            </Badge>
            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-4">
              {title}
            </h1>
            <p className="text-lg text-muted-foreground max-w-3xl">
              {description}
            </p>
          </header>

          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 mt-12">
            <ArticleContent>{children}</ArticleContent>
          </div>
        </article>

        <section className="py-16 border-t border-border">
          <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl font-bold tracking-tight mb-3">
              {ctaTitle}
            </h2>
            <p className="text-muted-foreground mb-6 max-w-xl mx-auto">
              {ctaDescription}
            </p>
            <Button size="lg" asChild>
              <Link href={ctaHref}>
                {ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
