"use client";

import React from "react";
import { PageTransition } from "@/components/motion/YarnAnimations";

export default function Template({ children }: { children: React.ReactNode }) {
  return <PageTransition>{children}</PageTransition>;
}
