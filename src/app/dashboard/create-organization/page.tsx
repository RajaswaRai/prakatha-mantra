import { Suspense } from "react";
import type { Metadata } from "next";
import { AjukanOrganisasi } from "@/components/halaman/dashboard/AjukanOrganisasi";
import { IsiHalaman } from "@/components/shell/Mahasiswa";
import { SkeletonDaftar } from "@/components/ui/Status";

export const metadata: Metadata = { title: "Ajukan organisasi baru" };

/** S11 · Ajukan organisasi baru · S11b status pengajuan (?status=). */
export default function HalamanAjukanOrganisasi() {
  return (
    <Suspense
      fallback={
        <IsiHalaman lebar="7xl">
          <SkeletonDaftar baris={6} />
        </IsiHalaman>
      }
    >
      <AjukanOrganisasi />
    </Suspense>
  );
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
