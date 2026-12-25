import type { Metadata } from "next";
import { HalamanPengumuman } from "@/components/halaman/workspace/Pengumuman";

export const metadata: Metadata = { title: "Pengumuman organisasi" };

/** S08b Pengumuman (baca) · S09b tulis/kirim (pengurus). */
export default function Halaman() {
  return <HalamanPengumuman />;
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
