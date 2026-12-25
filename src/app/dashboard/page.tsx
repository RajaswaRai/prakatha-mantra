import type { Metadata } from "next";
import { BerandaMahasiswa } from "@/components/halaman/dashboard/Beranda";

export const metadata: Metadata = { title: "Beranda" };

/** S01 · Beranda mahasiswa (S03 onboarding bila belum punya organisasi). */
export default function HalamanBerandaMahasiswa() {
  return <BerandaMahasiswa />;
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
