"use client";

import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowRight, Sparkles } from "lucide-react";

const pipelineSteps = [
  { label: "IDEA", icon: "💡" },
  { label: "AI ANALYSIS", icon: "🤖" },
  { label: "ARCHITECTURE", icon: "🏗" },
  { label: "DEVELOPMENT", icon: "⚡" },
  { label: "AUTOMATION", icon: "⚙" },
  { label: "PRODUCTION", icon: "🚀" },
];

export function Hero() {
  return (
    <section className="relative min-h-screen flex items-center justify-center overflow-hidden pt-16">
      {/* Subtle grid background */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#e5e5e51a_1px,transparent_1px),linear-gradient(to_bottom,#e5e5e51a_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_110%)]" />

      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 py-20 lg:py-32">
        <div className="text-center max-w-4xl mx-auto">
          {/* Status badge */}
          <div className="inline-flex items-center gap-2 mb-8 animate-fade-in">
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
            </span>
            <Badge variant="secondary" className="text-xs font-mono tracking-wider">
              SYSTEM ONLINE — AI READY — AVAILABLE FOR PROJECTS
            </Badge>
          </div>

          {/* Main title */}
          <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-bold tracking-tight mb-6 animate-slide-up">
            Desarrollo Full Stack{" "}
            <span className="bg-gradient-to-r from-foreground via-foreground/80 to-foreground/60 bg-clip-text text-transparent">
              impulsado por
            </span>{" "}
            <span className="relative">
              Inteligencia Artificial
              <svg
                className="absolute -bottom-2 left-0 w-full"
                viewBox="0 0 300 12"
                fill="none"
              >
                <path
                  d="M2 8c50-6 100-6 148-3s100 3 148-2"
                  stroke="currentColor"
                  strokeWidth="2"
                  strokeLinecap="round"
                  className="text-muted-foreground/40"
                />
              </svg>
            </span>
          </h1>

          {/* Description */}
          <p className="text-lg sm:text-xl text-muted-foreground max-w-2xl mx-auto mb-8 animate-slide-up [animation-delay:100ms]">
            Desarrollo aplicaciones, sistemas empresariales, sitios web y
            automatizaciones a medida utilizando WordPress, Laravel, Next.js e
            Inteligencia Artificial.
          </p>

          {/* Badge */}
          <div className="mb-10 animate-slide-up [animation-delay:200ms]">
            <Badge variant="outline" className="text-xs font-mono tracking-widest px-4 py-1.5">
              FULL STACK • AI • AUTOMATION
            </Badge>
          </div>

          {/* CTAs */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-16 animate-slide-up [animation-delay:300ms]">
            <Button size="lg" asChild>
              <Link href="/cotizar">
                <Sparkles className="h-4 w-4" />
                Solicitar cotización
                <ArrowRight className="h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <Link href="#servicios">Explorar servicios</Link>
            </Button>
          </div>

          {/* Pipeline visualization */}
          <div className="animate-slide-up [animation-delay:400ms]">
            <div className="inline-flex flex-wrap items-center justify-center gap-2 sm:gap-3">
              {pipelineSteps.map((step, i) => (
                <div key={step.label} className="flex items-center gap-2 sm:gap-3">
                  <div className="flex items-center gap-2 px-3 py-2 rounded-lg bg-secondary/50 border border-border text-xs font-mono">
                    <span>{step.icon}</span>
                    <span className="text-muted-foreground">{step.label}</span>
                  </div>
                  {i < pipelineSteps.length - 1 && (
                    <div className="hidden sm:block text-muted-foreground/30">
                      →
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
