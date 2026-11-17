"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Link2, MessageCircle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Avatar, Foto } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { ChipPilihan, FilterBar } from "@/components/ui/Filter";
import { Search } from "@/components/ui/Form";
import { KartuArtikel } from "@/components/ui/Kartu";
import { Breadcrumb, Tab } from "@/components/ui/Navigasi";
import { EmptyState, KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { useToast } from "@/components/ui/Toast";
import { formatAngka, tanggalPenuh } from "@/lib/format";
import { useMuat } from "@/services/inti";
import { ARTIKEL, KATEGORI_ARTIKEL, type Artikel } from "@/data/artikel";

const terbaru = [...ARTIKEL].sort((a, b) => b.tanggal.localeCompare(a.tanggal));

/** P11 · Blog: 1 artikel besar + paling banyak dibaca + terbaru, filter kategori/organisasi. */
export function DaftarBlog() {
  const [kategori, setKategori] = useState("terbaru");
  const [q, setQ] = useState("");
  const [org, setOrg] = useState<string[]>([]);
  const { status, ulangi } = useMuat("blog");
  const daftarOrg = useMemo(() => [...new Set(ARTIKEL.map((a) => a.org))].sort(), []);
  const hasil = useMemo(() => {
    const kata = q.trim().toLowerCase();
    return terbaru
      .filter((a) => kategori === "terbaru" || a.kategori === kategori)
      .filter((a) => !org.length || org.includes(a.org))
      .filter((a) => !kata || [a.judul, a.ringkasan, a.penulis, a.org].some((t) => t.toLowerCase().includes(kata)));
  }, [kategori, q, org]);
  const tanpaFilter = kategori === "terbaru" && !q && !org.length;
  const utama = tanpaFilter ? ARTIKEL.find((a) => a.slug === "catatan-dari-designlab")! : hasil[0];
  const populer = [...ARTIKEL].sort((a, b) => b.dibaca - a.dibaca).filter((a) => a.slug !== utama?.slug).slice(0, 3);
  const sisa = hasil.filter((a) => a.slug !== utama?.slug);

  return (
    <div className="mx-auto max-w-[1440px] space-y-7 px-4 py-6 md:px-8 md:py-10 xl:px-20 xl:py-12">
      <header className="space-y-2 border-b border-border-default pb-4">
        <h1 className="mt-display-xl text-text-heading-display">Blog</h1>
        <p className="mt-body-l text-text-secondary">Kabar, liputan, dan panduan dari organisasi dan Pusat Kemahasiswaan.</p>
      </header>
      <div className="flex flex-col gap-3 xl:flex-row xl:items-end">
        <Tab
          label="Kategori artikel"
          aktif={kategori}
          onPilih={setKategori}
          className="min-w-0 flex-1"
          item={[{ id: "terbaru", label: "Terbaru" }, ...KATEGORI_ARTIKEL.map((k) => ({ id: k, label: k }))]}
        />
        <div className="flex flex-col gap-3 md:flex-row md:items-center">
          <Search nilai={q} onUbah={setQ} label="Cari artikel" placeholder="Cari artikel…" className="md:w-72" />
          <FilterBar>
            <ChipPilihan label="Organisasi" opsi={daftarOrg.map((o) => ({ nilai: o, label: o }))} terpilih={org} onUbah={setOrg} />
          </FilterBar>
        </div>
      </div>
      <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar tipe="kartu" baris={3} />}>
        {!utama ? (
          <EmptyState
            tipe="pencarian"
            judul="Tidak ada artikel yang cocok"
            isi="Coba kategori lain atau hapus filter organisasi."
            aksi={
              <Button
                varian="secondary"
                onClick={() => {
                  setKategori("terbaru");
                  setQ("");
                  setOrg([]);
                }}
              >
                Hapus filter
              </Button>
            }
          />
        ) : (
          <>
            <div className="grid gap-10 xl:grid-cols-[minmax(0,760px)_minmax(0,1fr)] xl:gap-12">
              <KartuArtikel a={utama} href={`/blog/${utama.slug}`} varian="besar" prioritas />
              {tanpaFilter ? (
                <aside aria-labelledby="h-populer" className="space-y-4">
                  <h2 id="h-populer" className="mt-label-m uppercase text-text-muted">
                    Paling banyak dibaca
                  </h2>
                  <ol className="space-y-4">
                    {populer.map((a, i) => (
                      <li key={a.slug} className="flex gap-4 border-b border-border-subtle pb-4 last:border-0">
                        <span className="mt-display-m w-6 shrink-0 text-action-accent" aria-hidden>
                          {i + 1}
                        </span>
                        <div className="min-w-0">
                          <Link href={`/blog/${a.slug}`} className="mt-heading-h4 line-clamp-2 rounded-sm text-text-heading hover:underline">
                            {a.judul}
                          </Link>
                          <p className="mt-caption mt-1 text-text-muted">
                            {a.org} · {formatAngka(a.dibaca)} kali dibaca
                          </p>
                        </div>
                      </li>
                    ))}
                  </ol>
                </aside>
              ) : null}
            </div>
            {sisa.length ? (
              <section aria-labelledby="h-terbaru" className="space-y-5">
                <h2 id="h-terbaru" className="mt-heading-h3 text-text-heading">
                  {tanpaFilter ? "Terbaru" : `${hasil.length} artikel`}
                </h2>
                <div className="grid gap-x-8 gap-y-5 md:grid-cols-2">
                  {sisa.map((a) => (
                    <KartuArtikel key={a.slug} a={a} href={`/blog/${a.slug}`} />
                  ))}
                </div>
              </section>
            ) : null}
          </>
        )}
      </KeadaanMuat>
    </div>
  );
}

/** P12 · Detail artikel (serif, kutipan bergaris marun, bagikan, artikel terkait). */
export function DetailArtikel({ a }: { a: Artikel }) {
  const toast = useToast();
  const terkait = ARTIKEL.filter((x) => x.slug !== a.slug && (x.orgSlug === a.orgSlug || x.kategori === a.kategori)).slice(0, 3);
  const salin = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      toast({ judul: "Tautan disalin", jenis: "sukses" });
    } catch {
      toast({ judul: "Tautan tidak bisa disalin", isi: "Salin dari bilah alamat browser.", jenis: "galat" });
    }
  };
  const bagikanWa = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(`${a.judul} — ${window.location.href}`)}`;
    window.open(url, "_blank", "noopener");
  };
  return (
    <article className="mx-auto max-w-[880px] space-y-6 px-4 py-6 md:px-8 md:py-10 xl:py-12">
      <Breadcrumb item={[{ label: "Blog", href: "/blog" }, { label: a.kategori }]} />
      <header className="space-y-4">
        <p className="mt-label-m uppercase text-action-accent-subtle-text">
          {a.kategori} · {a.org}
        </p>
        <h1 className="mt-display-xl text-balance text-text-heading-display">{a.judul}</h1>
        <p className="mt-artikel-kutipan text-text-secondary">{a.ringkasan}</p>
        <div className="flex flex-col gap-3 border-b border-border-default pb-5 sm:flex-row sm:items-center">
          <div className="flex min-w-0 flex-1 items-center gap-3">
            <Avatar nama={a.penulis} ukuran="l" />
            <div className="min-w-0">
              <p className="mt-body-m-strong text-text-primary">{a.penulis}</p>
              <p className="mt-caption text-text-secondary">
                {a.org} · <time dateTime={a.tanggal}>{tanggalPenuh(a.tanggal)}</time> · {a.waktuBaca}
              </p>
            </div>
          </div>
          <div className="flex gap-2">
            <Button varian="secondary" ukuran="s" ikonKiri={MessageCircle} onClick={bagikanWa}>
              WhatsApp
            </Button>
            <Button varian="secondary" ukuran="s" ikonKiri={Link2} onClick={salin}>
              Salin tautan
            </Button>
          </div>
        </div>
      </header>
      <figure className="space-y-2">
        <Foto rasio="16/9" keterangan={`Foto sampul: ${a.judul}`} prioritas />
        <figcaption className="mt-caption text-text-muted">Foto: dokumentasi {a.org}</figcaption>
      </figure>
      <div className="space-y-5">
        {a.isi.map((b, i) =>
          b.t === "h2" ? (
            <h2 key={i} className="mt-display-m pt-3 text-text-heading-display">
              {b.isi}
            </h2>
          ) : b.t === "kutipan" ? (
            <blockquote key={i} className="space-y-2 border-l-[3px] border-action-accent py-2 pl-6">
              <p className="mt-artikel-kutipan text-text-heading-display">&ldquo;{b.isi}&rdquo;</p>
              {b.oleh ? <footer className="mt-caption text-text-secondary">— {b.oleh}</footer> : null}
            </blockquote>
          ) : (
            <p key={i} className="mt-artikel-isi text-text-primary">
              {b.isi}
            </p>
          ),
        )}
      </div>
      <div className="flex flex-wrap gap-2">
        {[a.kategori, a.org].map((t) => (
          <Badge key={t} nada="neutral">
            #{t.replace(/\s+/g, "")}
          </Badge>
        ))}
      </div>
      {terkait.length ? (
        <section aria-labelledby="h-terkait" className="space-y-5 border-t border-border-default pt-6">
          <h2 id="h-terkait" className="mt-heading-h3 text-text-heading">
            Artikel terkait
          </h2>
          <div className="space-y-5">
            {terkait.map((x) => (
              <KartuArtikel key={x.slug} a={x} href={`/blog/${x.slug}`} />
            ))}
          </div>
        </section>
      ) : null}
    </article>
  );
}
