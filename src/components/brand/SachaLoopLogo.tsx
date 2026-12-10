"use client";

import React from "react";

interface SachaLoopLogoProps {
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
}

export function SachaLoopLogo({
  showTagline = false,
  size = "md",
  className = "",
}: SachaLoopLogoProps) {
  const iconSize = size === "sm" ? 34 : size === "lg" ? 52 : 40;

  return (
    <div className={`inline-flex items-center gap-3 select-none ${className}`}>
      {/* Original Burgundy Yarn-and-Hook Emblem */}
      <svg
        width={iconSize}
        height={iconSize}
        viewBox="0 0 64 64"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        aria-hidden="true"
        className="shrink-0"
      >
        {/* Outer soft loop ring */}
        <circle
          cx="30"
          cy="34"
          r="20"
          stroke="#641F25"
          strokeWidth="1.6"
          fill="#EAE0D2"
          fillOpacity="0.45"
        />
        {/* Yarn ball textured arcs */}
        <path
          d="M14 29C20 22 33 21 44 27"
          stroke="#641F25"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M12 36C21 29 36 28 48 35"
          stroke="#641F25"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M17 44C25 38 37 37 45 43"
          stroke="#641F25"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
        <path
          d="M23 16C20 26 22 41 29 52"
          stroke="#641F25"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        <path
          d="M34 15C31 25 33 39 39 50"
          stroke="#641F25"
          strokeWidth="1.4"
          strokeLinecap="round"
        />
        {/* Diagonal crochet hook resting gracefully across the yarn ball */}
        <path
          d="M18 53L50 13C52 10.5 55.5 11.5 55 14.5C54.6 16.5 52.5 17 51 15.8"
          stroke="#641F25"
          strokeWidth="2.4"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        {/* Delicate trailing yarn loop */}
        <path
          d="M47 45C52 48 56 44 55 39C54 35 49 36 50 40"
          stroke="#641F25"
          strokeWidth="1.5"
          strokeLinecap="round"
        />
      </svg>

      <div className="flex flex-col leading-none">
        <span
          className={`font-serif tracking-[0.08em] text-[#641F25] font-semibold uppercase ${
            size === "sm"
              ? "text-lg"
              : size === "lg"
              ? "text-3xl"
              : "text-xl sm:text-2xl"
          }`}
        >
          Sacha Loop
        </span>
        {showTagline && (
          <span className="mt-1 text-[10px] sm:text-[11px] tracking-[0.18em] uppercase text-[#635D56] font-medium">
            A Little World of Handmade Treasures
          </span>
        )}
      </div>
    </div>
  );
}
