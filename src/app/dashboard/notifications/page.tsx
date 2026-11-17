import type { Metadata } from "next";
import { HalamanNotifikasi } from "@/components/halaman/dashboard/Notifikasi";

export const metadata: Metadata = { title: "Notifikasi" };

/** S15 · Notifikasi. */
export default function HalamanNotifikasiPage() {
  return <HalamanNotifikasi />;
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
