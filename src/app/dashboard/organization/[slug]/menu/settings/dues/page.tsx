import type { Metadata } from "next";
import { PengaturanIuranOrg } from "@/components/halaman/workspace/Pengaturan";

export const metadata: Metadata = { title: "Pengaturan · Iuran" };

/** S10e Pengaturan iuran. */
export default function Halaman() {
  return <PengaturanIuranOrg />;
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
