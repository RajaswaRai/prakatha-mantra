import { Suspense } from "react";
import type { Metadata } from "next";
import { HalamanMasuk } from "@/components/halaman/auth/Auth";
import { SkeletonDaftar } from "@/components/ui/Status";

export const metadata: Metadata = { title: "Masuk" };

/** P04 · Masuk dengan Google (simulasi). */
export default function Halaman() {
  return (
    <Suspense fallback={<SkeletonDaftar baris={3} />}>
      <HalamanMasuk />
    </Suspense>
  );
}
