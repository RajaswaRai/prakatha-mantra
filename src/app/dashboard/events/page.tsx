import { Suspense } from "react";
import type { Metadata } from "next";
import { DaftarAcara } from "@/components/halaman/dashboard/Acara";
import { IsiHalaman } from "@/components/shell/Mahasiswa";
import { SkeletonDaftar } from "@/components/ui/Status";

export const metadata: Metadata = { title: "Acara" };

/** S12 · Acara (daftar/kalender). Tamu tidak punya menu Acara. */
export default function HalamanAcara() {
  return (
    <Suspense
      fallback={
        <IsiHalaman lebar="7xl">
          <SkeletonDaftar tipe="kartu" baris={6} />
        </IsiHalaman>
      }
    >
      <DaftarAcara />
    </Suspense>
  );
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
