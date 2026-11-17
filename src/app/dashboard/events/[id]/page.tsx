import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailAcara } from "@/components/halaman/dashboard/Acara";
import { IsiHalaman } from "@/components/shell/Mahasiswa";
import { SkeletonDaftar } from "@/components/ui/Status";
import { PenandaDinamis } from "@/components/ui/PenandaDinamis";
import { ACARA, cariAcara } from "@/data/acara";

export function generateStaticParams() {
  return ACARA.map((a) => ({ id: a.id }));
}

export async function generateMetadata({ params }: PageProps<"/dashboard/events/[id]">): Promise<Metadata> {
  const a = cariAcara((await params).id);
  return { title: a ? a.judul : "Acara tidak ditemukan" };
}

async function Isi({ params }: { params: PageProps<"/dashboard/events/[id]">["params"] }) {
  const a = cariAcara((await params).id);
  if (!a) notFound();
  return <DetailAcara a={a} />;
}

/** S13 · Detail acara · S13b pop-up daftar · S13c sudah terdaftar. */
export default function HalamanDetailAcara({ params }: PageProps<"/dashboard/events/[id]">) {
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
