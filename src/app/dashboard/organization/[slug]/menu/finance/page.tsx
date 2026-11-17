import { Suspense } from "react";
import type { Metadata } from "next";
import { HalamanKeuangan } from "@/components/halaman/workspace/Keuangan";
import { SkeletonDaftar } from "@/components/ui/Status";

export const metadata: Metadata = { title: "Keuangan organisasi" };

/** S09e Keuangan (?tab=verifikasi). */
export default function Halaman() {
  return (
    <Suspense fallback={<SkeletonDaftar baris={5} />}>
      <HalamanKeuangan />
    </Suspense>
  );
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
