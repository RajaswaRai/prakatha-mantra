"use client";

import Link from "next/link";
import { AtSign, Bell, BellRing, Clock, Mail, MapPin, ShieldCheck, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge, Eyebrow, LogoOrg } from "@/components/ui/Badge";
import { Avatar, Foto } from "@/components/ui/Avatar";
import { JudulBagian, KartuAcara, KartuArtikel } from "@/components/ui/Kartu";
import { EmptyState } from "@/components/ui/Status";
import { useToast } from "@/components/ui/Toast";
import { usePersona } from "@/lib/persona";
import { cn } from "@/lib/utils";
import { formatAngka } from "@/lib/format";
import { useIkutiKabar } from "@/services/mahasiswa";
import { useDivisi, useProfilPublik } from "@/services/workspace";
import { ACARA } from "@/data/acara";
import { ARTIKEL } from "@/data/artikel";
import { KATEGORI_NAMA, type Organisasi } from "@/data/organisasi";

function BarisKontak({ ikon: I, label, nilai }: { ikon: typeof Mail; label: string; nilai: string }) {
  return (
    <div className="flex items-start gap-3">
      <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-bg-surface-sunken text-text-secondary">
        <I size={18} aria-hidden />
      </span>
      <div className="min-w-0">
        <p className="mt-caption text-text-muted">{label}</p>
        <p className="mt-body-m-strong wrap-anywhere text-text-primary">{nilai}</p>
      </div>
    </div>
  );
}

/** P03 · Web organisasi (dilihat tamu). Isi hero & bagian mengikuti Pengaturan · Profil publik (S10c). */
export function WebOrganisasi({ o }: { o: Organisasi }) {
  const { persona } = usePersona();
  const toast = useToast();
  const [profil] = useProfilPublik(o.slug);
  const [divisi] = useDivisi(o.slug);
  const [diikuti, aturDiikuti] = useIkutiKabar();
  const hmti = o.slug === "hmti";
  const tampil = (id: string) => !hmti || profil.bagian.find((b) => b.id === id)?.tampil !== false;
  const acara = ACARA.filter((a) => a.orgSlug === o.slug && a.visibilitas === "publik");
  const artikel = ARTIKEL.filter((a) => a.orgSlug === o.slug);
  const ditutup = o.pendaftaran.status === "ditutup";
  const tujuan = `/dashboard/organization/${o.slug}?gabung=1`;
  const hrefGabung = persona ? tujuan : `/login?next=${encodeURIComponent(tujuan)}`;
  const ikut = diikuti.includes(o.slug);

  if (hmti && !profil.terbit) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-16">
        <h1 className="sr-only">{o.nama}</h1>
        <EmptyState judul="Halaman organisasi sedang disiapkan" isi={`${o.singkatan} belum menerbitkan halaman publiknya. Coba lagi nanti.`} aksi={<Button href="/organization">Lihat organisasi lain</Button>} />
      </div>
    );
  }

  const jangkar = [
    ["tentang", "Tentang", tampil("tentang")],
    ["pengurus", "Pengurus", tampil("pengurus") && !!o.pengurus?.length],
    ["divisi", "Divisi", tampil("divisi") && divisi.length > 0],
    ["acara", "Acara", tampil("acara") && acara.length > 0],
    ["artikel", "Artikel", tampil("artikel") && artikel.length > 0],
    ["kontak", "Kontak", tampil("kontak")],
  ].filter((x) => x[2]) as [string, string, boolean][];

  const tombolGabung = (penuh?: boolean, kecil?: boolean) =>
    ditutup ? (
      <Button disabled varian="secondary" ukuran={kecil ? "s" : "m"} penuh={penuh}>
        Pendaftaran ditutup
      </Button>
    ) : (
      <Button href={hrefGabung} ikonKiri={UserPlus} ukuran={kecil ? "s" : "m"} penuh={penuh}>
        {kecil ? "Gabung" : hmti ? profil.tombol : "Ajukan bergabung"}
      </Button>
    );

  return (
    <>
      {/* Bilah identitas + navigasi jangkar */}
      <div className="sticky top-15 z-20 border-b border-border-subtle bg-bg-surface md:top-18">
        <div className="mx-auto flex max-w-[1440px] items-center gap-3 px-4 py-2.5 md:px-8 xl:px-20">
          <LogoOrg kategori={o.kategori} teks={o.logo} ukuran="s" className="size-9" />
          <p className="mt-body-m-strong min-w-0 truncate text-text-heading">
            {o.singkatan}
            <span className="hidden md:inline"> · Universitas Nusantara</span>
          </p>
          <nav aria-label={`Bagian halaman ${o.singkatan}`} className="ml-auto hidden items-center gap-1 lg:flex">
            {jangkar.map(([id, label]) => (
              <Link key={id} href={`#${id}`} className="mt-button-s inline-flex min-h-8 items-center rounded-md px-3 text-action-ghost-text hover:bg-action-ghost-hover">
                {label}
              </Link>
            ))}
          </nav>
          <div className="ml-auto lg:ml-2">
            <span className="md:hidden">{tombolGabung(false, true)}</span>
            <span className="hidden md:inline">{tombolGabung(false)}</span>
          </div>
        </div>
      </div>

      {/* Hero organisasi */}
      <section className="bg-bg-hero">
        <div className="mx-auto grid max-w-[1440px] gap-6 px-4 pb-8 pt-7 md:px-8 md:py-12 xl:grid-cols-[minmax(0,1fr)_560px] xl:items-center xl:gap-14 xl:px-20 xl:py-16">
          <div className="min-w-0 space-y-5">
            <Badge nada="success" ikon={ShieldCheck}>
              Organisasi terverifikasi
            </Badge>
            <h1 className="mt-display-xl text-balance text-text-heading-display">{hmti ? profil.judul : o.nama}</h1>
            <p className="mt-body-l max-w-2xl text-text-secondary">
              {hmti ? `${o.nama} Universitas Nusantara: ${profil.subjudul}` : o.deskripsi}
            </p>
            <div className="flex flex-col gap-3 sm:flex-row">
              <span className="sm:w-auto">{tombolGabung(true)}</span>
              <Button
                varian="secondary"
                ikonKiri={ikut ? BellRing : Bell}
                aria-pressed={ikut}
                className="w-full sm:w-auto"
                onClick={() => {
                  aturDiikuti((d) => (ikut ? d.filter((x) => x !== o.slug) : [...d, o.slug]));
                  toast({ judul: ikut ? `Berhenti mengikuti ${o.singkatan}` : `Kamu mengikuti kabar ${o.singkatan}`, jenis: "sukses" });
                }}
              >
                {ikut ? `Mengikuti ${o.singkatan}` : `Ikuti kabar ${o.singkatan}`}
              </Button>
            </div>
            <ul className="flex items-center gap-4 pt-1 md:gap-7" aria-label={`${o.singkatan} dalam angka`}>
              {[
                [formatAngka(o.anggota), "anggota aktif"],
                [String(divisi.length || "—"), "divisi"],
                [String(o.berdiri), "tahun berdiri"],
              ].map(([a, b], i) => (
                <li key={b} className="flex items-center gap-4 md:gap-7">
                  {i ? <span aria-hidden className="h-10 w-px bg-border-default" /> : null}
                  <p>
                    <span className="mt-angka-stat block text-action-accent">{a}</span>
                    <span className="mt-caption block text-text-secondary">{b}</span>
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <Foto rasio="4/3" keterangan={`Foto sampul ${o.singkatan} (diunggah pengurus)`} className="rounded-2xl" />
        </div>
      </section>

      <div className="mx-auto max-w-[1440px] space-y-14 px-4 py-10 md:px-8 md:py-14 xl:space-y-24 xl:px-20 xl:py-20">
        {tampil("tentang") ? (
          <section id="tentang" aria-labelledby="h-tentang" className="grid scroll-mt-36 gap-6 xl:grid-cols-[minmax(0,1fr)_520px] xl:gap-16">
            <div className="space-y-4">
              <Eyebrow>Tentang kami</Eyebrow>
              <h2 id="h-tentang" className="mt-display-l text-text-heading-display">
                {hmti ? "Tempat belajar yang tidak ada di jadwal kuliah." : `Mengenal ${o.singkatan}`}
              </h2>
              <p className="mt-body-l text-text-secondary">
                {o.deskripsi} {o.kontak?.sekretariat ? `Sekretariat: ${o.kontak.sekretariat}.` : ""}
              </p>
              <div className="flex flex-wrap gap-2">
                <Badge nada="neutral">{o.jenis}</Badge>
                <Badge nada="neutral">{KATEGORI_NAMA[o.kategori]}</Badge>
                <Badge nada="neutral">{o.fakultas}</Badge>
              </div>
            </div>
            {o.visi || o.misi?.length ? (
              <div className="space-y-3 rounded-xl border border-border-default bg-bg-surface p-5 md:p-6">
                {o.visi ? (
                  <>
                    <h3 className="mt-heading-h4 text-text-heading">Visi</h3>
                    <p className="mt-body-m text-text-secondary">{o.visi}</p>
                  </>
                ) : null}
                {o.misi?.length ? (
                  <>
                    <h3 className="mt-heading-h4 pt-1 text-text-heading">Misi</h3>
                    <ul className="mt-body-m list-disc space-y-1.5 pl-5 text-text-primary marker:text-text-muted">
                      {o.misi.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </>
                ) : null}
              </div>
            ) : null}
          </section>
        ) : null}

        {tampil("pengurus") && o.pengurus?.length ? (
          <section id="pengurus" aria-labelledby="h-pengurus" className="scroll-mt-36 space-y-6">
            <JudulBagian id="h-pengurus" eyebrow="Pengurus" judul={o.kabinet ?? "Pengurus inti"} />
            <ul className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4 xl:gap-4">
              {o.pengurus.map((p) => (
                <li key={p.nama} className="flex items-center gap-3 rounded-xl border border-border-default bg-bg-surface p-4 xl:flex-col xl:p-5 xl:text-center">
                  <Avatar nama={p.nama} ukuran="l" />
                  <div className="min-w-0">
                    <p className="mt-body-m-strong text-text-primary">{p.nama}</p>
                    <p className="mt-caption text-text-secondary">
                      {p.jabatan} · angkatan {p.angkatan}
                    </p>
                  </div>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {tampil("divisi") && divisi.length ? (
          <section id="divisi" aria-labelledby="h-divisi" className="scroll-mt-36 space-y-6">
            <JudulBagian id="h-divisi" eyebrow="Divisi" judul={`${divisi.length} divisi, satu ${o.jenis === "HIMA" ? "himpunan" : "organisasi"}`} />
            <ul className="grid gap-4 md:grid-cols-2">
              {divisi.map((d) => (
                <li key={d.nama} className="space-y-2 rounded-xl border border-border-default bg-bg-surface p-5">
                  <h3 className="mt-heading-h4 text-text-heading">Divisi {d.nama}</h3>
                  <p className="mt-body-s text-text-secondary">{d.deskripsi}</p>
                  <p className="mt-caption text-text-muted">
                    Kepala: {d.kepala} · {d.anggota} anggota
                  </p>
                </li>
              ))}
            </ul>
          </section>
        ) : null}

        {tampil("acara") && acara.length ? (
          <section id="acara" aria-labelledby="h-acara" className="scroll-mt-36 space-y-6">
            <JudulBagian id="h-acara" eyebrow="Acara" judul={`Kegiatan terbuka ${o.singkatan}`} />
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {acara.map((a) => (
                <KartuAcara
                  key={a.id}
                  a={a}
                  href={persona ? `/dashboard/events/${a.id}` : `/login?next=${encodeURIComponent(`/dashboard/events/${a.id}`)}`}
                />
              ))}
            </div>
            {!persona ? <p className="mt-caption text-text-muted">Masuk dengan akun mahasiswa untuk mendaftar acara.</p> : null}
          </section>
        ) : null}

        {tampil("artikel") && artikel.length ? (
          <section id="artikel" aria-labelledby="h-artikel" className="scroll-mt-36 space-y-6">
            <JudulBagian id="h-artikel" eyebrow="Artikel" judul={`Kabar dari ${o.singkatan}`} tautan={{ label: "Semua artikel", href: "/blog" }} />
            <div className="grid gap-5 md:grid-cols-2 md:gap-8">
              {artikel.slice(0, 4).map((a) => (
                <KartuArtikel key={a.slug} a={a} href={`/blog/${a.slug}`} />
              ))}
            </div>
          </section>
        ) : null}
      </div>

      {tampil("kontak") ? (
        <section id="kontak" aria-labelledby="h-kontak" className="scroll-mt-36 bg-action-primary-subtle">
          <div className="mx-auto grid max-w-[1440px] grid-cols-1 gap-6 px-4 py-8 md:px-8 md:py-12 xl:grid-cols-[minmax(0,1fr)_420px] xl:gap-12 xl:px-20 xl:py-14">
            <div className="space-y-3">
              <Eyebrow>Bergabung</Eyebrow>
              <h2 id="h-kontak" className="mt-display-m text-text-heading-display">
                {ditutup ? "Pendaftaran sedang ditutup" : "Pendaftaran anggota 2026/2027 dibuka"}
              </h2>
              <p className="mt-body-m flex flex-wrap items-center gap-2 text-text-secondary">
                {ditutup ? "Ikuti kabar organisasi ini untuk tahu kapan pendaftaran dibuka lagi." : `Terbuka untuk mahasiswa aktif. ${o.pendaftaran.label}.`}
              </p>
              <div className={cn("pt-1", ditutup && "hidden")}>{tombolGabung()}</div>
            </div>
            <div className="space-y-4 rounded-xl border border-border-default bg-bg-surface p-5 md:p-6">
              {o.kontak?.email ? <BarisKontak ikon={Mail} label="Email" nilai={o.kontak.email} /> : null}
              {o.kontak?.instagram ? <BarisKontak ikon={AtSign} label="Instagram" nilai={o.kontak.instagram} /> : null}
              <BarisKontak ikon={MapPin} label="Sekretariat" nilai={o.kontak?.sekretariat ?? "Gedung Pusat Kegiatan Mahasiswa"} />
              {hmti ? <BarisKontak ikon={Clock} label="Kumpul rutin" nilai="Kamis, 16.00–18.00 WIB" /> : null}
            </div>
          </div>
        </section>
      ) : null}
    </>
  );
}
