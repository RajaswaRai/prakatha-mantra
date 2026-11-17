import { Suspense } from "react";
import type { Metadata } from "next";
import { DaftarOrganisasi } from "@/components/halaman/DaftarOrganisasi";
import { SkeletonDaftar } from "@/components/ui/Status";

export const metadata: Metadata = { title: "Organisasi" };

/** P02 · Daftar organisasi (tamu). */
export default function HalamanOrganisasi() {
  return (
    <div className="mx-auto max-w-[1440px] px-4 py-6 md:px-8 md:py-10 xl:px-20 xl:py-12">
      <Suspense fallback={<SkeletonDaftar tipe="kartu" baris={6} />}>
        <DaftarOrganisasi mode="publik" />
      </Suspense>
    </div>
  );
}
