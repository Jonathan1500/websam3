"use client";

import { Badge } from "@/components/ui/badge";

const stacks = [
  {
    title: "Frontend",
    items: ["Next.js", "TypeScript", "JavaScript", "HTML", "CSS", "Tailwind"],
  },
  {
    title: "Backend",
    items: ["Laravel", "PHP", "Node.js", "REST APIs"],
  },
  {
    title: "Database",
    items: ["Supabase", "PostgreSQL", "MySQL"],
  },
  {
    title: "Infrastructure",
    items: ["Vercel", "Cloudflare", "Plesk", "cPanel"],
  },
  {
    title: "Integrations",
    items: ["APIs", "Payments", "Telegram", "AI", "Automation"],
  },
];

export function FullStackSection() {
  return (
    <section id="fullstack" className="py-20 lg:py-32">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <Badge variant="outline" className="mb-4 text-xs font-mono">
            FULL STACK
          </Badge>
          <h2 className="text-3xl sm:text-4xl font-bold tracking-tight mb-4">
            Full Stack, de frontend
            <br />
            <span className="text-muted-foreground">a backend</span>
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-6 max-w-5xl mx-auto">
          {stacks.map((stack) => (
            <div key={stack.title}>
              <h3 className="text-xs font-mono text-muted-foreground mb-3 tracking-wider uppercase">
                {stack.title}
              </h3>
              <div className="space-y-2">
                {stack.items.map((item) => (
                  <div
                    key={item}
                    className="px-3 py-2 rounded-lg bg-secondary/50 text-sm border border-border/50"
                  >
                    {item}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
