import React from "react";
import { YarnLoader } from "@/components/motion/YarnAnimations";

export default function Loading() {
  return (
    <div className="min-h-[60vh] flex items-center justify-center bg-[#F8F3E9]">
      <YarnLoader label="Unraveling a little magic..." />
    </div>
  );
}
