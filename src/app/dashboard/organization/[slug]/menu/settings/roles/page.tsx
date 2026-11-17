import type { Metadata } from "next";
import { PengaturanPeran } from "@/components/halaman/workspace/PengaturanPeran";

export const metadata: Metadata = { title: "Pengaturan · Peran" };

/** S10 Peran (ala Discord). */
export default function Halaman() {
  return <PengaturanPeran />;
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
