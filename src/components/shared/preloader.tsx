"use client";

import { useState, useEffect } from "react";

export function Preloader() {
  const [loading, setLoading] = useState(true);
  const [fadeOut, setFadeOut] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => {
      setFadeOut(true);
      setTimeout(() => setLoading(false), 500);
    }, 1800);

    return () => clearTimeout(timer);
  }, []);

  if (!loading) return null;

  return (
    <div
      className={`fixed inset-0 z-[100] flex flex-col items-center justify-center bg-background transition-opacity duration-500 ${
        fadeOut ? "opacity-0 pointer-events-none" : "opacity-100"
      }`}
    >
      <div className="relative mb-8">
        <div className="absolute inset-0 -m-4 rounded-full border-2 border-primary/20 animate-ping" />

        <div className="relative flex items-center justify-center w-20 h-20 rounded-2xl bg-primary text-primary-foreground">
          {/* Nueva marca: mismo code mark del logo (</> + sparkle), en currentColor para heredar el tema */}
          <svg
            viewBox="0 0 48 48"
            className="w-10 h-10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <g>
              <rect x="1.5" y="1.5" width="45" height="45" rx="14" stroke="currentColor" strokeWidth="2.5" />
              <path d="M19.5 18.5 12.5 24l7 5.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M28.5 18.5l7 5.5-7 5.5" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M26.4 17.5 21.6 30.5" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M40 6.4l1.2 2.7 2.7 1.2-2.7 1.2-1.2 2.7-1.2-2.7-2.7-1.2 2.7-1.2z" fill="currentColor" />
            </g>
          </svg>
        </div>
      </div>

      <div className="flex items-center gap-1.5">
        <span className="text-lg font-semibold tracking-tight text-foreground">
          Sam
        </span>
        <span className="text-lg font-semibold tracking-tight text-blue-500">
          Dev
        </span>
        <span className="text-lg font-semibold tracking-tight text-foreground">
          Gt
        </span>
      </div>

      <div className="flex items-center gap-1.5 mt-4">
        <span
          className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
          style={{ animationDelay: "0ms" }}
        />
        <span
          className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
          style={{ animationDelay: "150ms" }}
        />
        <span
          className="w-1.5 h-1.5 rounded-full bg-primary animate-bounce"
          style={{ animationDelay: "300ms" }}
        />
      </div>
    </div>
  );
}
