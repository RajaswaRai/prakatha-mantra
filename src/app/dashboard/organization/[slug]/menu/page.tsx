import type { Metadata } from "next";
import { HalamanRingkasan } from "@/components/halaman/workspace/Ringkasan";

export const metadata: Metadata = { title: "Ringkasan organisasi" };

/** S08 Ringkasan anggota · S09 Ringkasan pengurus. */
export default function Halaman() {
  return <HalamanRingkasan />;
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
