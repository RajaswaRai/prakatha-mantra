import type { Metadata } from "next";
import { HalamanDokumen } from "@/components/halaman/workspace/Dokumen";

export const metadata: Metadata = { title: "Dokumen organisasi" };

/** S08f Dokumen anggota · S09f semua folder (pengurus). */
export default function Halaman() {
  return <HalamanDokumen />;
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
