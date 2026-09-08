"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, MessageSquare } from "lucide-react";
import { siteConfig } from "@/lib/config";

export function CTASection() {
  return (
    <section id="contacto" className="py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="relative rounded-3xl border border-border bg-card p-8 sm:p-12 lg:p-16 text-center overflow-hidden">
          {/* Subtle background pattern */}
          <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5e51a_1px,transparent_1px),linear-gradient(to_bottom,#e5e5e51a_1px,transparent_1px)] bg-[size:3rem_3rem] [mask-image:radial-gradient(ellipse_50%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

          <div className="relative">
            <Badge variant="outline" className="mb-6 text-xs font-mono">
              AVAILABLE FOR PROJECTS
            </Badge>

            <h2 className="text-3xl sm:text-4xl lg:text-5xl font-bold tracking-tight mb-6">
              ¿Tienes una idea?
            </h2>

            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-10">
              Cuéntame qué necesitas. Analizaré tus requisitos y te mostraré cómo
              podría convertirse en una solución digital.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Button size="lg" asChild>
                <Link href="/cotizar">
                  Solicitar cotización
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button variant="outline" size="lg" asChild>
                <a
                  href={siteConfig.telegram.url}
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  <MessageSquare className="h-4 w-4" />
                  Hablar por Telegram
                </a>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
