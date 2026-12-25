import { Suspense } from "react";
import type { Metadata } from "next";
import { HalamanAnggota } from "@/components/halaman/workspace/Anggota";
import { SkeletonDaftar } from "@/components/ui/Status";

export const metadata: Metadata = { title: "Anggota organisasi" };

/** S08d Direktori · S09d Pendaftar + anggota (?tab=pendaftar). */
export default function Halaman() {
  return (
    <Suspense fallback={<SkeletonDaftar baris={5} />}>
      <HalamanAnggota />
    </Suspense>
  );
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
