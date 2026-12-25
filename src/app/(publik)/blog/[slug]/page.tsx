import { Suspense } from "react";
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailArtikel } from "@/components/halaman/publik/Blog";
import { SkeletonDaftar } from "@/components/ui/Status";
import { ARTIKEL, cariArtikel } from "@/data/artikel";

export function generateStaticParams() {
  return ARTIKEL.map((a) => ({ slug: a.slug }));
}

export async function generateMetadata({ params }: PageProps<"/blog/[slug]">): Promise<Metadata> {
  const a = cariArtikel((await params).slug);
  return { title: a ? a.judul : "Artikel tidak ditemukan", description: a?.ringkasan };
}

async function Isi({ params }: { params: PageProps<"/blog/[slug]">["params"] }) {
  const a = cariArtikel((await params).slug);
  if (!a) notFound();
  return <DetailArtikel a={a} />;
}

/** P12 · Detail artikel. */
export default function HalamanArtikel({ params }: PageProps<"/blog/[slug]">) {
  return (
    <Suspense fallback={<div className="mx-auto max-w-[880px] px-4 py-10"><SkeletonDaftar baris={5} /></div>}>
      <Isi params={params} />
    </Suspense>
  );
}
