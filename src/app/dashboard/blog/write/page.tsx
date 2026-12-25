import { Suspense } from "react";
import type { Metadata } from "next";
import { TulisArtikel } from "@/components/halaman/dashboard/TulisArtikel";
import { IsiHalaman } from "@/components/shell/Mahasiswa";
import { SkeletonDaftar } from "@/components/ui/Status";

export const metadata: Metadata = { title: "Tulis artikel" };

/** S14b · Tulis/ubah artikel (?id=). */
export default function HalamanTulisArtikel() {
  return (
    <Suspense
      fallback={
        <IsiHalaman lebar="7xl">
          <SkeletonDaftar baris={6} />
        </IsiHalaman>
      }
    >
      <TulisArtikel />
    </Suspense>
  );
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
