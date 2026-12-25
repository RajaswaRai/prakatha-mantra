import { Suspense } from "react";
import type { Metadata } from "next";
import { HalamanAgenda } from "@/components/halaman/workspace/Agenda";
import { SkeletonDaftar } from "@/components/ui/Status";

export const metadata: Metadata = { title: "Agenda organisasi" };

/** S08c Agenda + konfirmasi hadir · S09c Acara & agenda (?buat=1). */
export default function Halaman() {
  return (
    <Suspense fallback={<SkeletonDaftar baris={5} />}>
      <HalamanAgenda />
    </Suspense>
  );
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
