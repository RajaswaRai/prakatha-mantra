import type { Metadata } from "next";
import { HalamanIuranSaya } from "@/components/halaman/workspace/Iuran";

export const metadata: Metadata = { title: "Iuran saya" };

/** S08e Iuran saya. */
export default function Halaman() {
  return <HalamanIuranSaya />;
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
