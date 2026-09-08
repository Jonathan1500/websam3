import { Navbar } from "@/components/layout/navbar";
import { Footer } from "@/components/layout/footer";
import { Hero } from "@/components/sections/hero";
import { WhatIDo } from "@/components/sections/what-i-do";
import { WordPressSection } from "@/components/sections/wordpress";
import { LaravelSection } from "@/components/sections/laravel";
import { NextjsSection } from "@/components/sections/nextjs";
import { FullStackSection } from "@/components/sections/fullstack";
import { AISection } from "@/components/sections/ai-section";
import { AutomationSection } from "@/components/sections/automation";
import { ProcessSection } from "@/components/sections/process";
import { PortfolioSection } from "@/components/sections/portfolio";
import { WhyMeSection } from "@/components/sections/why-me";
import { CTASection } from "@/components/sections/cta";

export default function Home() {
  return (
    <>
      <Navbar />
      <main className="flex-1">
        <Hero />
        <WhatIDo />
        <div id="servicios">
          <WordPressSection />
          <LaravelSection />
          <NextjsSection />
          <FullStackSection />
          <AISection />
          <AutomationSection />
        </div>
        <ProcessSection />
        <PortfolioSection />
        <WhyMeSection />
        <CTASection />
      </main>
      <Footer />
    </>
  );
}
