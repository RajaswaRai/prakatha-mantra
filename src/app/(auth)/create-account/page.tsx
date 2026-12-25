import { Suspense } from "react";
import type { Metadata } from "next";
import { HalamanLengkapiData } from "@/components/halaman/auth/Auth";
import { SkeletonDaftar } from "@/components/ui/Status";

export const metadata: Metadata = { title: "Lengkapi data" };

/** P06b · Lengkapi data mahasiswa. */
export default function Halaman() {
  return (
    <Suspense fallback={<SkeletonDaftar baris={3} />}>
      <HalamanLengkapiData />
    </Suspense>
  );
}
