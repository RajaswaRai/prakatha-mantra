"use client";

import { ArrowRight, CheckCircle2, LayoutDashboard, Newspaper } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Eyebrow } from "@/components/ui/Badge";
import { JudulBagian, KartuArtikel, KartuOrganisasi } from "@/components/ui/Kartu";
import { HeroCarousel, type Slide } from "@/components/ui/Lainnya";
import { KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { formatAngka } from "@/lib/format";
import { usePersona } from "@/lib/persona";
import { useMuat } from "@/services/inti";
import { ORGANISASI } from "@/data/organisasi";
import { ARTIKEL, cariArtikel } from "@/data/artikel";

const SLIDE: Slide[] = [
  { judul: "DesignLab 2026: 214 mahasiswa, 38 prototipe", label: "Cerita", href: "/blog/catatan-dari-designlab", src: "/img/hero1.png" },
  { judul: "HMTI juara 2 Gemastik 2026", label: "Prestasi", href: "/blog/hmti-juara-2-gemastik-2026" },
  { judul: "KSR kumpulkan 180 kantong darah", label: "Pengabdian", href: "/blog/ksr-180-kantong-darah" },
  { judul: "Mapanus bersihkan 1,2 ton sampah", label: "Cerita", href: "/blog/mapanus-bersihkan-sampah" },
];

const PILIHAN_ORG = ["hmti", "nrt", "swn", "ksr", "afk", "hmak"];

export function Beranda() {
  const { persona } = usePersona();
  const { status, ulangi } = useMuat("beranda");
  const jumlahOrg = ORGANISASI.length;
  const dibuka = ORGANISASI.filter((o) => o.pendaftaran.status !== "ditutup").length;
  const mahasiswa = ORGANISASI.reduce((s, o) => s + o.anggota, 0);
  const org = PILIHAN_ORG.map((s) => ORGANISASI.find((o) => o.slug === s)!).filter(Boolean);
  const utama = cariArtikel("catatan-dari-designlab") ?? ARTIKEL[0]!;
  const kecil = ARTIKEL.filter((a) => a.slug !== utama.slug).slice(0, 3);

  return (
    <>
      {/* Hero */}
      <section className="bg-bg-hero">
        <div className="mx-auto grid max-w-[1440px] gap-6 px-4 pb-8 pt-6 md:gap-10 md:px-8 md:py-12 xl:grid-cols-[minmax(0,1fr)_560px] xl:items-center xl:gap-16 xl:px-20 xl:pb-18 xl:pt-16">
          <div className="min-w-0 space-y-6">
            <Eyebrow>Pusat Kemahasiswaan · Universitas Nusantara</Eyebrow>
            <h1 className="mt-display-xl text-balance text-text-heading-display">Temukan organisasimu, baca kabarnya, lalu bergabung.</h1>
            <p className="mt-body-l max-w-2xl text-text-secondary">
              {jumlahOrg} UKM, himpunan, dan BEM terdaftar resmi di Mantra. Lihat siapa pengurusnya dan kapan pendaftaran dibuka — tanpa menunggu info dari grup WhatsApp.
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Button href="/organization" ikonKanan={ArrowRight} className="w-full sm:w-auto">
                Jelajahi Organisasi
              </Button>
              <Button href="/blog" varian="secondary" ikonKiri={Newspaper} className="w-full sm:w-auto">
                Baca Blog
              </Button>
            </div>
            <ul className="flex items-center gap-4 pt-2 md:gap-7" aria-label="Mantra dalam angka">
              {[
                [String(jumlahOrg), "organisasi terdaftar"],
                [formatAngka(mahasiswa), "anggota aktif"],
                [String(dibuka), "buka pendaftaran"],
              ].map(([a, b], i) => (
                <li key={b} className="flex items-center gap-4 md:gap-7">
                  {i ? <span aria-hidden className="h-10 w-px bg-border-default" /> : null}
                  <p className="min-w-0">
                    <span className="mt-angka-stat block text-action-accent">{a}</span>
                    <span className="mt-caption block max-w-24 text-text-secondary md:max-w-none">{b}</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <HeroCarousel slide={SLIDE} />
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-12 px-4 py-10 md:space-y-16 md:px-8 md:py-14 xl:space-y-24 xl:px-20 xl:py-20">
        {/* Organisasi */}
        <section aria-labelledby="judul-org" className="space-y-6">
          <JudulBagian id="judul-org" eyebrow="Organisasi" judul="Kenali organisasi di kampus" tautan={{ label: "Lihat semua organisasi", href: "/organization" }} />
          <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar tipe="kartu" baris={3} />}>
            <div className="grid gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-3">
              {org.map((o, i) => (
                <div key={o.slug} className={i >= 3 ? "hidden md:block" : undefined}>
                  <KartuOrganisasi o={o} href={`/organization/${o.slug}`} ringkas />
                </div>
              ))}
            </div>
          </KeadaanMuat>
        </section>

        {/* Blog */}
        <section aria-labelledby="judul-blog" className="space-y-6">
          <JudulBagian id="judul-blog" eyebrow="Blog · dari organisasi & Pusat Kemahasiswaan" judul="Cerita dari kampus" tautan={{ label: "Semua artikel blog", href: "/blog" }} />
          <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar tipe="kartu" baris={2} />}>
            <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] xl:gap-10">
              <KartuArtikel a={utama} href={`/blog/${utama.slug}`} varian="besar" />
              <div className="flex min-w-0 flex-col gap-5">
                {kecil.map((a) => (
                  <KartuArtikel key={a.slug} a={a} href={`/blog/${a.slug}`} />
                ))}
              </div>
            </div>
          </KeadaanMuat>
        </section>
      </div>

      {/* Ajakan mendaftar */}
      <section className="bg-action-primary-subtle">
        <div className="mx-auto flex max-w-[1440px] flex-col gap-6 px-4 py-8 md:px-8 md:py-12 xl:flex-row xl:items-center xl:gap-12 xl:px-20 xl:py-14">
          <div className="min-w-0 flex-1 space-y-3">
            <Eyebrow>Untuk mahasiswa Universitas Nusantara</Eyebrow>
            <h2 className="mt-display-l text-text-heading-display">Satu akun mahasiswa, semua organisasi kampus.</h2>
            <ul className="flex flex-col gap-2 md:flex-row md:flex-wrap md:gap-x-6">
              {["Status pengajuan terlihat langsung", "Tagihan iuran & bukti bayar di satu tempat", "Daftar acara kampus + pengingat H-1"].map((t) => (
                <li key={t} className="mt-body-s flex items-center gap-2 text-text-primary">
                  <CheckCircle2 size={16} className="shrink-0 text-status-success-icon" aria-hidden />
                  {t}
                </li>
              ))}
            </ul>
          </div>
          <div className="flex flex-col gap-2 xl:items-end">
            {persona ? (
              <Button href="/dashboard" ikonKiri={LayoutDashboard} className="w-full sm:w-auto">
                Buka dashboard {persona.namaDepan}
              </Button>
            ) : (
              <>
                <Button href="/register" ikonKanan={ArrowRight} className="w-full sm:w-auto">
                  Buat akun mahasiswa
                </Button>
                <p className="mt-caption text-text-secondary">Gratis · 2 menit · data dilindungi UU PDP</p>
              </>
            )}
          </div>
        </div>
      </section>
    </>
  );
}
