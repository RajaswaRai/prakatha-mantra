import { Suspense } from "react";
import type { Metadata } from "next";
import { DaftarOrganisasi } from "@/components/halaman/DaftarOrganisasi";
import { IsiHalaman } from "@/components/shell/Mahasiswa";
import { SkeletonDaftar } from "@/components/ui/Status";

export const metadata: Metadata = { title: "Organisasi" };

/** S06 · Organisasi (versi dashboard: blok "Organisasimu" + ajukan organisasi baru). */
export default function HalamanOrganisasiDashboard() {
  return (
    <IsiHalaman lebar="7xl">
      <Suspense fallback={<SkeletonDaftar tipe="kartu" baris={6} />}>
        <DaftarOrganisasi mode="dashboard" />
      </Suspense>
    </IsiHalaman>
  );
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
