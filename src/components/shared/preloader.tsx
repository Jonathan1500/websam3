"use client";

import { useState, useEffect } from "react";
import Image from "next/image";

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
      {/* Animated Logo Mark */}
      <div className="relative mb-8">
        {/* Outer ring pulse */}
        <div className="absolute inset-0 -m-4 rounded-full border-2 border-primary/20 animate-ping" />

        {/* Logo container */}
        <div className="relative flex items-center justify-center w-20 h-20 rounded-2xl bg-primary text-primary-foreground">
          {/* Animated bracket SVG */}
          <svg
            viewBox="0 0 40 40"
            className="w-10 h-10"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
          >
            <defs>
              <linearGradient id="preloaderGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" style={{ stopColor: "#fafafa" }} />
                <stop offset="100%" style={{ stopColor: "#a3a3a3" }} />
              </linearGradient>
              <linearGradient id="preloaderAccent" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" style={{ stopColor: "#60a5fa" }} />
                <stop offset="100%" style={{ stopColor: "#22d3ee" }} />
              </linearGradient>
            </defs>
            <g transform="translate(2, 2)">
              {/* Bracket shape - animated draw */}
              <path
                d="M4 0 C1.8 0 0 1.8 0 4 L0 16 C0 17.1 0.9 18 2 18 L3 18 L3 16 L2 16 L2 4 C2 2.9 2.9 2 4 2 L14 2 C15.1 2 16 2.9 16 4 L16 16 C16 17.1 15.1 18 14 18 L4 18 L4 20 L14 20 C16.2 20 18 18.2 18 16 L18 4 C18 1.8 16.2 0 14 0 Z"
                fill="url(#preloaderGrad)"
                className="animate-[draw_1.5s_ease-in-out_forwards]"
                style={{
                  strokeDasharray: 120,
                  strokeDashoffset: 0,
                }}
              />
              {/* Slash */}
              <path
                d="M7 6 L13 14 L11 14 L5 6 Z"
                fill="url(#preloaderAccent)"
                className="animate-[slashDraw_1s_ease-in-out_0.5s_forwards]"
                style={{
                  strokeDasharray: 30,
                  strokeDashoffset: 0,
                }}
              />
            </g>
          </svg>
        </div>
      </div>

      {/* Loading text */}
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

      {/* Loading dots */}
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
