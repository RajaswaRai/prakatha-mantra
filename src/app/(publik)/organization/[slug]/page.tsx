import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WebOrganisasi } from "@/components/halaman/publik/WebOrganisasi";
import { SkeletonDaftar } from "@/components/ui/Status";
import { ORGANISASI, cariOrganisasi } from "@/data/organisasi";

export function generateStaticParams() {
  return ORGANISASI.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: PageProps<"/organization/[slug]">): Promise<Metadata> {
  const o = cariOrganisasi((await params).slug);
  return { title: o ? o.singkatan : "Organisasi tidak ditemukan", description: o?.deskripsi };
}

async function Isi({ params }: { params: PageProps<"/organization/[slug]">["params"] }) {
  const o = cariOrganisasi((await params).slug);
  if (!o) notFound();
  return <WebOrganisasi o={o} />;
}

/** P03 · Web organisasi. */
export default function HalamanWebOrganisasi({ params }: PageProps<"/organization/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[1440px] px-4 py-10 md:px-8 xl:px-20"><SkeletonDaftar tipe="kartu" baris={3} /></div>}>
      <Isi params={params} />
    </Suspense>
  );
}
