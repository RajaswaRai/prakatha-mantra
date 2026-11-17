import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailOrganisasiMhs } from "@/components/halaman/dashboard/DetailOrganisasi";
import { IsiHalaman } from "@/components/shell/Mahasiswa";
import { SkeletonDaftar } from "@/components/ui/Status";
import { PenandaDinamis } from "@/components/ui/PenandaDinamis";
import { cariOrganisasi } from "@/data/organisasi";

export async function generateMetadata({ params }: PageProps<"/dashboard/organization/[slug]">): Promise<Metadata> {
  const o = cariOrganisasi((await params).slug);
  return { title: o ? o.singkatan : "Organisasi tidak ditemukan" };
}

async function Isi({ params }: { params: PageProps<"/dashboard/organization/[slug]">["params"] }) {
  const o = cariOrganisasi((await params).slug);
  if (!o) notFound();
  return <DetailOrganisasiMhs o={o} />;
}

/** S07 · Organisasi (belum anggota) · S07b pop-up ajukan (?gabung=1) · S07c pengajuan ditinjau. */
export default function HalamanDetailOrganisasi({ params }: PageProps<"/dashboard/organization/[slug]">) {
  return (
    <>
    <PenandaDinamis />
    <Suspense
      fallback={
        <IsiHalaman lebar="7xl">
          <SkeletonDaftar tipe="kartu" baris={3} />
        </IsiHalaman>
      }
    >
      <Isi params={params} />
    </Suspense>
    </>
  );
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
