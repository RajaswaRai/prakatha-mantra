import type { Metadata } from "next";
import { PengaturanDivisi } from "@/components/halaman/workspace/Pengaturan";

export const metadata: Metadata = { title: "Pengaturan · Divisi" };

/** S10b Divisi. */
export default function Halaman() {
  return <PengaturanDivisi />;
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
