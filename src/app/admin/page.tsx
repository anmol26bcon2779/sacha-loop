import React from "react";
import type { Metadata } from "next";
import { AdminClient } from "@/components/admin/AdminClient";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Atelier Admin",
  description: "Protected Sacha Loop boutique administration dashboard.",
  robots: { index: false, follow: false },
};

export default function AdminPage() {
  return <AdminClient />;
}
