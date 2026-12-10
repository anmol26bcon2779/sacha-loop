"use client";

import React from "react";
import { motion } from "framer-motion";

/**
 * 1. Hero Animation: Gently rotating yarn ball with a smooth looping thread curve.
 */
export function HeroYarnArt({ className = "" }: { className?: string }) {
  return (
    <div className={`relative pointer-events-none select-none ${className}`}>
      <svg
        viewBox="0 0 360 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-auto"
        aria-hidden="true"
      >
        {/* Flowing continuous looping thread */}
        <motion.path
          d="M15 215 C 75 235, 110 155, 158 178 C 195 195, 165 245, 136 226 C 108 208, 138 142, 206 146 C 265 150, 295 190, 345 170"
          stroke="#641F25"
          strokeOpacity="0.45"
          strokeWidth="2"
          strokeLinecap="round"
          initial={{ pathLength: 0.15, opacity: 0.4 }}
          animate={{ pathLength: [0.2, 1, 0.2], opacity: [0.45, 0.85, 0.45] }}
          transition={{ duration: 9, repeat: Infinity, ease: "easeInOut" }}
        />
        <motion.path
          d="M25 235 C 95 258, 175 220, 240 232 C 292 242, 325 208, 350 218"
          stroke="#A7B29A"
          strokeOpacity="0.55"
          strokeWidth="1.4"
          strokeDasharray="4 6"
          strokeLinecap="round"
          animate={{ strokeDashoffset: [0, -40] }}
          transition={{ duration: 10, repeat: Infinity, ease: "linear" }}
        />

        {/* Gently Rotating Yarn Ball */}
        <motion.g
          style={{ originX: "235px", originY: "110px" }}
          animate={{ rotate: 360 }}
          transition={{ duration: 36, repeat: Infinity, ease: "linear" }}
        >
          <circle
            cx="235"
            cy="110"
            r="58"
            fill="#EAE0D2"
            stroke="#641F25"
            strokeWidth="2"
          />
          <path
            d="M182 96 C 208 74, 260 72, 288 94"
            stroke="#641F25"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M178 114 C 210 92, 262 92, 292 115"
            stroke="#641F25"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M188 134 C 216 116, 258 116, 282 135"
            stroke="#641F25"
            strokeWidth="1.6"
            strokeLinecap="round"
          />
          <path
            d="M208 58 C 198 92, 204 134, 224 164"
            stroke="#641F25"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M244 53 C 234 88, 238 132, 256 164"
            stroke="#641F25"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M268 64 C 264 95, 266 125, 274 150"
            stroke="#D9B9B4"
            strokeWidth="2"
            strokeLinecap="round"
          />
        </motion.g>

        {/* Resting Wooden Crochet Hook */}
        <motion.g
          animate={{ y: [0, -4, 0], rotate: [-1, 1, -1] }}
          style={{ originX: "235px", originY: "110px" }}
          transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
        >
          <path
            d="M168 175 L 298 38 C 304 31 314 35 312 43 C 310 49 303 50 300 46"
            stroke="#641F25"
            strokeWidth="4.2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          <path
            d="M168 175 L 282 55"
            stroke="#D9B9B4"
            strokeWidth="1.2"
            strokeLinecap="round"
          />
        </motion.g>
      </svg>
    </div>
  );
}

/**
 * 2. Page Loading Indicator: Small animated yarn ball with crochet hook.
 */
export function YarnLoader({ label = "Stitching together..." }: { label?: string }) {
  return (
    <div className="flex flex-col items-center justify-center py-14 gap-4" role="status">
      <div className="relative w-16 h-16">
        <motion.svg
          viewBox="0 0 64 64"
          className="w-16 h-16"
          fill="none"
          aria-hidden="true"
        >
          <motion.g
            style={{ originX: "30px", originY: "34px" }}
            animate={{ rotate: 360 }}
            transition={{ duration: 4.5, repeat: Infinity, ease: "linear" }}
          >
            <circle
              cx="30"
              cy="34"
              r="18"
              fill="#EAE0D2"
              stroke="#641F25"
              strokeWidth="1.8"
            />
            <path d="M14 29 C 22 22, 38 22, 46 29" stroke="#641F25" strokeWidth="1.4" />
            <path d="M13 37 C 22 30, 38 30, 47 37" stroke="#641F25" strokeWidth="1.4" />
            <path d="M23 17 C 20 27, 22 41, 29 51" stroke="#641F25" strokeWidth="1.3" />
          </motion.g>
          <motion.path
            d="M16 52 L 50 12 C 52 9.5 56 11 55 14 C 54.5 16 52 16.5 50.5 15"
            stroke="#641F25"
            strokeWidth="2.4"
            strokeLinecap="round"
            animate={{ rotate: [-5, 5, -5] }}
            style={{ originX: "32px", originY: "32px" }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          />
        </motion.svg>
      </div>
      <p className="font-serif italic text-base text-[#641F25] tracking-wide">
        {label}
      </p>
    </div>
  );
}

/**
 * 3. Scroll Reveal wrapper: Peaceful reveal on scroll.
 */
export function Reveal({
  children,
  delay = 0,
  className = "",
  y = 22,
}: {
  children: React.ReactNode;
  delay?: number;
  className?: string;
  y?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.12 }}
      transition={{ duration: 0.65, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 6. Soft Page Transition wrapper.
 */
export function PageTransition({
  children,
  className = "",
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/**
 * 8. Background Details: Subtle yarn-thread SVG curve backdrop.
 */
export function ThreadBackdrop() {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden -z-10 opacity-40"
      aria-hidden="true"
    >
      <svg
        className="absolute -top-24 -left-24 w-[520px] h-[520px] text-[#D9B9B4]"
        viewBox="0 0 400 400"
        fill="none"
      >
        <path
          d="M-20 120 C 80 80, 140 220, 240 160 C 320 112, 340 240, 420 200"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="6 8"
        />
      </svg>
      <svg
        className="absolute bottom-10 -right-24 w-[540px] h-[420px] text-[#A7B29A]"
        viewBox="0 0 400 400"
        fill="none"
      >
        <path
          d="M-20 260 C 90 190, 170 310, 270 220 C 340 155, 370 250, 430 210"
          stroke="currentColor"
          strokeWidth="1.2"
          strokeDasharray="5 9"
        />
      </svg>
    </div>
  );
}

/**
 * 9. Floating Elements: Subtle decorative floating crochet loop motif.
 */
export function FloatingThreadAccent({ className = "" }: { className?: string }) {
  return (
    <motion.svg
      viewBox="0 0 80 80"
      fill="none"
      className={`pointer-events-none select-none ${className}`}
      aria-hidden="true"
      animate={{ y: [0, -8, 0], rotate: [0, 3, 0] }}
      transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
    >
      <path
        d="M12 50 C 22 25, 48 25, 52 44 C 55 58, 36 62, 34 46 C 32 30, 56 18, 68 32"
        stroke="#641F25"
        strokeOpacity="0.28"
        strokeWidth="1.6"
        strokeLinecap="round"
      />
      <circle cx="68" cy="32" r="2.5" fill="#D9B9B4" />
    </motion.svg>
  );
}
