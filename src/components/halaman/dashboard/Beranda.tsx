"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  ArrowRight,
  Building2,
  CalendarDays,
  ClipboardList,
  Megaphone,
  Newspaper,
  Plus,
  Receipt,
  Search,
  Ticket,
  Upload,
  UserCheck,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge, BadgeStatus, ChipPeran, LogoOrg } from "@/components/ui/Badge";
import { ChipFilter } from "@/components/ui/Filter";
import { Blok, BlokTanggal, Kartu, KartuAcara, KartuArtikel, KartuOrganisasi } from "@/components/ui/Kartu";
import { EmptyState, KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { useToast } from "@/components/ui/Toast";
import { IsiHalaman } from "@/components/shell/Mahasiswa";
import { usePersona } from "@/lib/persona";
import { cn } from "@/lib/utils";
import { rupiah, selisihHari, tanggalPendek, tanggalPenuh } from "@/lib/format";
import { HARI_INI_ISO, hariIni } from "@/lib/hariIni";
import { useMuat } from "@/services/inti";
import { useKeanggotaan, useMinat, usePengajuanOrganisasi, usePengajuanSaya, useRsvp } from "@/services/mahasiswa";
import { namaBulanTagihan, useAgenda, useBukti, useIuranSaya, usePendaftar, usePengumuman } from "@/services/workspace";
import { ModalUnggahBukti } from "./ModalUnggahBukti";
import { ACARA, cariAcara } from "@/data/acara";
import { ARTIKEL } from "@/data/artikel";
import { MINAT } from "@/data/lainnya";
import { ORGANISASI, cariOrganisasi, type Kategori } from "@/data/organisasi";
import { REKENING, type TagihanIuran } from "@/data/workspace";
import type { Persona } from "@/data/persona";

function sapaan() {
  const j = new Date().getHours();
  if (j < 11) return "Selamat pagi";
  if (j < 15) return "Selamat siang";
  if (j < 18) return "Selamat sore";
  return "Selamat malam";
}

/** Beranda mahasiswa: S01 (sudah berorganisasi) atau S03 onboarding minat (belum punya organisasi). */
export function BerandaMahasiswa() {
  const { persona } = usePersona();
  const keanggotaan = useKeanggotaan(persona?.id);
  if (!persona) return null;
  return keanggotaan.length ? <BerandaAnggota p={persona} /> : <Onboarding p={persona} />;
}

/* ---------------- S01 ---------------- */

interface ItemAgenda {
  id: string;
  tanggal: string;
  judul: string;
  meta: string;
  href: string;
  label: "internal" | "publik" | "terdaftar";
}

function BerandaAnggota({ p }: { p: Persona }) {
  const { status, ulangi } = useMuat("beranda-mhs");
  const keanggotaan = useKeanggotaan(p.id);
  const anggotaHmti = keanggotaan.find((k) => k.orgSlug === "hmti");
  const agendaHmti = useAgenda("hmti");
  const rsvp = useRsvp(p.id);
  const pengumuman = usePengumuman("hmti", p.id);
  const [iuran] = useIuranSaya(p.id, "hmti");
  const [modal, setModal] = useState<TagihanIuran | null>(null);

  const agenda = useMemo<ItemAgenda[]>(() => {
    const dariOrg: ItemAgenda[] = anggotaHmti
      ? agendaHmti
          .filter((a) => a.status === "terbit" && a.tanggal >= HARI_INI_ISO)
          .filter((a) => a.untuk === "Semua anggota" || a.untuk === anggotaHmti.divisi)
          .filter((a) => !a.acaraId || !rsvp.sudah(a.acaraId))
          .map((a) => ({
            id: a.id,
            tanggal: a.tanggal,
            judul: a.judul + (a.jenis === "internal" ? " · HMTI" : ""),
            meta: `${a.tanggal === HARI_INI_ISO ? "Hari ini" : tanggalPendek(a.tanggal)} · ${a.waktu} · ${a.lokasi}`,
            href: "/dashboard/organization/hmti/menu/agenda",
            label: a.jenis,
          }))
      : [];
    const dariRsvp: ItemAgenda[] = rsvp.daftar
      .map((r) => cariAcara(r.acaraId))
      .filter((a): a is NonNullable<typeof a> => !!a && a.tanggal >= HARI_INI_ISO)
      .map((a) => ({
        id: a.id,
        tanggal: a.tanggal,
        judul: a.judul,
        meta: `${tanggalPendek(a.tanggal)} · ${a.waktu} · ${a.lokasi} · pengingat H-1 aktif`,
        href: `/dashboard/events/${a.id}`,
        label: "terdaftar" as const,
      }));
    return [...dariOrg, ...dariRsvp].sort((a, b) => a.tanggal.localeCompare(b.tanggal)).slice(0, 4);
  }, [agendaHmti, anggotaHmti, rsvp]);

  const tagihan = iuran.find((t) => t.status === "belum" || t.status === "sebagian" || t.status === "ditolak");
  const menungguVerif = iuran.find((t) => t.status === "menunggu-verifikasi");
  const hariIniRapat = agenda.find((a) => a.tanggal === HARI_INI_ISO);

  const ringkasan = [
    hariIniRapat ? `Hari ini ada ${hariIniRapat.judul.replace(" · HMTI", "").toLowerCase()} (${hariIniRapat.meta.split(" · ")[1]}).` : "Tidak ada agenda hari ini.",
    tagihan ? `Iuran HMTI ${namaBulanTagihan(tagihan.bulan).split(" ")[0]} jatuh tempo ${selisihHari(tagihan.jatuhTempo)} hari lagi.` : null,
  ]
    .filter(Boolean)
    .join(" ");

  const pengumumanTampil = [
    ...(anggotaHmti
      ? pengumuman.daftar
          .filter((x) => x.untuk === "Semua anggota" || x.untuk === anggotaHmti.divisi)
          .slice(0, 3)
          .map((x) => ({ id: x.id, org: "HMTI", kategori: "himpunan" as Kategori, logo: "TI", teks: x.isi, waktu: x.waktu, baru: !pengumuman.dibaca(x.id) }))
      : []),
    ...(keanggotaan.some((k) => k.orgSlug === "ksr")
      ? [{ id: "ksr-1", org: "KSR PMI Unit", kategori: "sosial" as Kategori, logo: "KSR", teks: "Relawan donor darah 29 Okt: kumpul 07.30 di Lobi Rektorat, pakai rompi KSR.", waktu: "Kemarin", baru: true }]
      : []),
  ];

  const acaraBaru = ACARA.filter((a) => a.visibilitas === "publik" && a.tanggal > HARI_INI_ISO && !rsvp.sudah(a.id)).slice(0, 2);

  return (
    <IsiHalaman lebar="7xl">
      <div className="flex flex-col gap-4 md:flex-row md:items-end">
        <div className="min-w-0 flex-1 space-y-1.5">
          <p className="mt-label-m uppercase text-text-muted">{tanggalPenuh(hariIni())}</p>
          <h1 className="mt-display-m text-text-heading-display">
            {sapaan()}, {p.namaDepan}
          </h1>
          <p className="mt-body-l text-text-secondary">{ringkasan}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button href="/dashboard/organization" varian="secondary" ukuran="s" ikonKiri={Search} className="flex-1 md:flex-none">
            Cari organisasi
          </Button>
          <Button href="/dashboard/create-organization" varian="secondary" ukuran="s" ikonKiri={Plus} className="flex-1 md:flex-none">
            Ajukan organisasi
          </Button>
        </div>
      </div>

      <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar tipe="kartu" baris={4} />}>
        <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
          {/* Kolom kanan muncul lebih dulu di HP: organisasi & status pengajuan */}
          <div className="order-1 flex min-w-0 flex-col gap-6 md:grid md:grid-cols-2 xl:order-2 xl:flex">
            <OrganisasiSaya p={p} />
            <StatusPengajuan p={p} />
          </div>

          <div className="order-2 flex min-w-0 flex-col gap-6 xl:order-1">
            {anggotaHmti?.tingkat === "pengurus-inti" ? <PerluTindakan /> : null}

            <Blok judul="Agenda saya" ikon={CalendarDays} idJudul="h-agenda" tautan={{ label: "Kalender", href: "/dashboard/events?tampilan=kalender" }}>
              {agenda.length ? (
                <ul className="divide-y divide-border-subtle">
                  {agenda.map((a) => (
                    <li key={a.id} className="relative flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                      <BlokTanggal iso={a.tanggal} />
                      <div className="min-w-0 flex-1 space-y-1">
                        <Link href={a.href} className="mt-body-m-strong line-clamp-2 rounded-sm text-text-primary hover:underline">
                          {a.judul}
                        </Link>
                        <p className="mt-caption text-text-secondary">{a.meta}</p>
                      </div>
                      {a.label === "terdaftar" ? <BadgeStatus grup="rsvp" status="terdaftar" /> : <BadgeStatus grup="visibilitas-acara" status={a.label} />}
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState ringkas judul="Belum ada agenda" isi="Acara yang kamu daftar dan agenda organisasimu muncul di sini." aksi={<Button href="/dashboard/events" varian="secondary" ukuran="s">Lihat acara</Button>} />
              )}
            </Blok>

            {anggotaHmti ? (
              <Blok
                judul="Tagihan iuran"
                ikon={Receipt}
                idJudul="h-tagihan"
                nada={tagihan ? "accent" : undefined}
                tautan={{ label: "Riwayat", href: "/dashboard/organization/hmti/menu/dues" }}
              >
                {tagihan ? (
                  <div className="flex flex-col gap-4 md:flex-row md:items-center">
                    <div className="min-w-0 flex-1 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="mt-body-m-strong text-text-primary">Iuran HMTI · {namaBulanTagihan(tagihan.bulan)}</p>
                        <BadgeStatus grup="iuran" status={tagihan.status} />
                      </div>
                      <p className="mt-angka-stat text-text-heading">{rupiah(tagihan.nominal - tagihan.dibayar)}</p>
                      <p className="mt-caption text-status-accent-text">
                        Jatuh tempo {tanggalPenuh(tagihan.jatuhTempo)} · transfer ke {REKENING.bank} {REKENING.nomor} a.n. {REKENING.atasNama}
                      </p>
                    </div>
                    <Button ikonKiri={Upload} onClick={() => setModal(tagihan)} className="w-full md:w-auto">
                      Unggah bukti bayar
                    </Button>
                  </div>
                ) : menungguVerif ? (
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="mt-body-m text-text-primary">Bukti iuran {namaBulanTagihan(menungguVerif.bulan)} sedang diperiksa bendahara.</p>
                    <BadgeStatus grup="iuran" status="menunggu-verifikasi" />
                  </div>
                ) : (
                  <p className="mt-body-m text-text-secondary">Tidak ada tagihan yang perlu dibayar. Terima kasih!</p>
                )}
              </Blok>
            ) : null}

            <Blok judul="Pengumuman dari organisasimu" ikon={Megaphone} idJudul="h-pengumuman">
              {pengumumanTampil.length ? (
                <ul className="divide-y divide-border-subtle">
                  {pengumumanTampil.map((x) => (
                    <li key={x.id} className="flex items-start gap-3 py-3 first:pt-0 last:pb-0">
                      <LogoOrg kategori={x.kategori} teks={x.logo} ukuran="s" />
                      <div className="min-w-0 flex-1">
                        <p className="mt-caption text-text-muted">
                          {x.org} · {x.waktu}
                        </p>
                        <p className="mt-body-s text-text-primary">{x.teks}</p>
                      </div>
                      {x.baru ? (
                        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-misc-unread-dot">
                          <span className="sr-only">Belum dibaca</span>
                        </span>
                      ) : null}
                    </li>
                  ))}
                </ul>
              ) : (
                <EmptyState ringkas judul="Belum ada pengumuman" />
              )}
            </Blok>

            <Blok judul="Acara terbaru" ikon={Ticket} idJudul="h-acara" tautan={{ label: "Semua acara", href: "/dashboard/events" }}>
              <div className="grid gap-4 md:grid-cols-2">
                {acaraBaru.map((a) => (
                  <KartuAcara key={a.id} a={a} href={`/dashboard/events/${a.id}`} />
                ))}
              </div>
            </Blok>

            <Blok judul="Terbaru dari Blog" ikon={Newspaper} idJudul="h-blog" tautan={{ label: "Blog", href: "/blog" }}>
              <div className="space-y-4">
                {ARTIKEL.slice(0, 2).map((a) => (
                  <KartuArtikel key={a.slug} a={a} href={`/blog/${a.slug}`} />
                ))}
              </div>
            </Blok>
          </div>
        </div>
      </KeadaanMuat>

      <ModalUnggahBukti buka={!!modal} onTutup={() => setModal(null)} persona={p.id} slug="hmti" namaOrg="HMTI" tagihan={modal} />
    </IsiHalaman>
  );
}

function OrganisasiSaya({ p }: { p: Persona }) {
  const keanggotaan = useKeanggotaan(p.id);
  return (
    <Blok judul="Organisasi saya" ikon={Building2} idJudul="h-org-saya">
      <ul className="space-y-1">
        {keanggotaan.map((k) => {
          const o = cariOrganisasi(k.orgSlug);
          if (!o) return null;
          return (
            <li key={k.orgSlug}>
              <Link
                href={`/dashboard/organization/${o.slug}/menu`}
                className="-mx-2 flex min-h-11 items-center gap-3 rounded-lg px-2 py-2 hover:bg-bg-hover"
              >
                <LogoOrg kategori={o.kategori} teks={o.logo} ukuran="m" />
                <span className="min-w-0 flex-1">
                  <span className="mt-body-m-strong block truncate text-text-primary">{o.singkatan === "KSR" ? "KSR PMI Unit" : o.singkatan}</span>
                  <span className="mt-1 flex flex-wrap items-center gap-1.5">
                    <ChipPeran nama={k.jabatan} warna={k.warnaPeran} />
                    {k.divisi ? <span className="mt-caption text-text-muted">{k.divisi}</span> : null}
                  </span>
                </span>
                <ArrowRight size={16} className="shrink-0 text-text-muted" aria-hidden />
              </Link>
            </li>
          );
        })}
      </ul>
    </Blok>
  );
}

function StatusPengajuan({ p }: { p: Persona }) {
  const bergabung = usePengajuanSaya(p.id);
  const organisasi = usePengajuanOrganisasi(p.id);
  const item = [
    ...organisasi.map((x) => ({
      id: x.id,
      judul: x.nama,
      ket: "Pengajuan organisasi baru · ditinjau Pusat Kemahasiswaan",
      href: `/dashboard/create-organization?status=${x.id}`,
      badge: <BadgeStatus grup="pengajuan-organisasi" status={x.status} />,
    })),
    ...bergabung
      .filter((x) => x.status !== "diterima")
      .map((x) => ({
        id: x.id,
        judul: `Bergabung ke ${cariOrganisasi(x.orgSlug)?.singkatan ?? x.orgSlug}`,
        ket: `Diajukan ${tanggalPendek(x.diajukan)} · Divisi ${x.divisi}`,
        href: `/dashboard/organization/${x.orgSlug}`,
        badge:
          x.status === "wawancara" ? (
            <Badge nada="info">Diundang wawancara</Badge>
          ) : x.status === "ditolak" ? (
            <Badge nada="danger">Belum diterima</Badge>
          ) : (
            <BadgeStatus grup="keanggotaan" status="menunggu" />
          ),
      })),
  ];
  return (
    <Blok judul="Status pengajuan" ikon={ClipboardList} idJudul="h-status">
      {item.length ? (
        <ul className="divide-y divide-border-subtle">
          {item.map((x) => (
            <li key={x.id} className="space-y-1 py-2.5 first:pt-0 last:pb-0">
              <Link href={x.href} className="mt-body-s-strong block rounded-sm text-text-primary hover:underline">
                {x.judul}
              </Link>
              <p className="mt-caption text-text-secondary">{x.ket}</p>
              {x.badge}
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-body-s text-text-secondary">Tidak ada pengajuan yang sedang berjalan.</p>
      )}
    </Blok>
  );
}

/** Ringkasan tugas pengurus inti (Nadia): pendaftar & bukti iuran menunggu. */
function PerluTindakan() {
  const pendaftar = usePendaftar("hmti").filter((x) => x.status === "menunggu" || x.status === "wawancara");
  const bukti = useBukti("hmti").filter((x) => x.status === "menunggu");
  return (
    <Blok judul="Perlu tindakanmu" ikon={UserCheck} idJudul="h-tindakan">
      <div className="grid gap-3 md:grid-cols-2">
        {[
          { n: pendaftar.length, label: "pendaftar baru perlu ditinjau", href: "/dashboard/organization/hmti/menu/members?tab=pendaftar" },
          { n: bukti.length, label: "bukti iuran menunggu verifikasi", href: "/dashboard/organization/hmti/menu/finance?tab=verifikasi" },
        ].map((x) => (
          <Link
            key={x.label}
            href={x.href}
            className="flex min-h-11 items-center gap-3 rounded-lg border border-border-default p-3 hover:bg-bg-hover"
          >
            <span className="mt-angka-stat text-text-heading">{x.n}</span>
            <span className="mt-body-s min-w-0 flex-1 text-text-secondary">{x.label}</span>
            <ArrowRight size={16} className="shrink-0 text-text-muted" aria-hidden />
          </Link>
        ))}
      </div>
    </Blok>
  );
}

/* ---------------- S03 · onboarding minat ---------------- */

const MINAT_KE_KATEGORI: Record<string, Kategori[]> = {
  Teknologi: ["teknologi", "himpunan"],
  "Seni & Budaya": ["seni"],
  Olahraga: ["olahraga"],
  Penalaran: ["akademik"],
  Sosial: ["sosial"],
  Kerohanian: ["keagamaan"],
  Kewirausahaan: ["kewirausahaan"],
  Menulis: ["akademik"],
  Fotografi: ["seni"],
  Lingkungan: ["sosial"],
};

function Onboarding({ p }: { p: Persona }) {
  const toast = useToast();
  const [minat, aturMinat] = useMinat(p.id);
  const [pilihan, setPilihan] = useState<string[]>(minat);
  const [lewati, setLewati] = useState(false);
  const pengajuan = usePengajuanSaya(p.id);
  const sudahPilih = minat.length >= 2;

  const kategori = new Set(minat.flatMap((m) => MINAT_KE_KATEGORI[m] ?? []));
  const rekomendasi = ORGANISASI.filter((o) => o.pendaftaran.status !== "ditutup")
    .filter((o) => !sudahPilih || kategori.has(o.kategori) || (o.slug === "hmti" && p.prodi === "Teknik Informatika"))
    .sort((a, b) => (a.pendaftaran.sisaHari ?? 99) - (b.pendaftaran.sisaHari ?? 99))
    .slice(0, 3);

  const simpanMinat = () => {
    aturMinat(pilihan);
    toast({ judul: "Minat disimpan", isi: `${pilihan.length} minat · rekomendasi organisasi diperbarui.`, jenis: "sukses" });
  };

  return (
    <IsiHalaman lebar="6xl">
      <div className="space-y-2">
        <p className="mt-label-m uppercase text-text-muted">{tanggalPenuh(hariIni())}</p>
        <h1 className="mt-display-m text-text-heading-display">Selamat datang, {p.namaDepan}</h1>
        <p className="mt-body-l max-w-3xl text-text-secondary">
          {pengajuan.length
            ? "Pengajuan bergabungmu sedang diproses. Sambil menunggu, lihat acara kampus minggu ini."
            : "Kamu belum bergabung dengan organisasi mana pun. Pilih minat, kami tunjukkan organisasi yang sedang membuka pendaftaran."}
        </p>
      </div>

      {pengajuan.length ? <StatusPengajuan p={p} /> : null}

      {!lewati && !sudahPilih ? (
        <Kartu as="section" aria-labelledby="h-minat" className="space-y-4 p-5 md:p-7">
          <div className="flex flex-wrap items-center gap-2">
            <Badge nada="accent">Langkah 1 dari 2</Badge>
            <h2 id="h-minat" className="mt-body-s text-text-secondary">
              Pilih minimal 2 minat
            </h2>
          </div>
          <div className="flex flex-wrap gap-2.5" role="group" aria-label="Minat">
            {MINAT.map((m) => (
              <ChipFilter key={m} aktif={pilihan.includes(m)} onUbah={(v) => setPilihan((s) => (v ? [...s, m] : s.filter((x) => x !== m)))}>
                {m}
              </ChipFilter>
            ))}
          </div>
          <div className="flex flex-col gap-2 md:flex-row">
            <Button ikonKanan={ArrowRight} disabled={pilihan.length < 2} onClick={simpanMinat}>
              Tampilkan rekomendasi{pilihan.length ? ` (${pilihan.length} minat)` : ""}
            </Button>
            <Button varian="ghost" onClick={() => setLewati(true)}>
              Lewati
            </Button>
          </div>
          {pilihan.length === 1 ? <p className="mt-caption text-text-muted">Pilih 1 minat lagi untuk melihat rekomendasi.</p> : null}
        </Kartu>
      ) : sudahPilih ? (
        <div className="flex flex-wrap items-center gap-2">
          <span className="mt-body-s text-text-secondary">Minatmu:</span>
          {minat.map((m) => (
            <Badge key={m} nada="brand">
              {m}
            </Badge>
          ))}
          <Button varian="link" ukuran="s" onClick={() => { setPilihan(minat); aturMinat([]); }}>
            Ubah minat
          </Button>
        </div>
      ) : null}

      <section aria-labelledby="h-rekom" className="space-y-4">
        <h2 id="h-rekom" className="mt-heading-h3 text-text-heading">
          Sedang membuka pendaftaran{sudahPilih ? " · sesuai minatmu" : ""}
        </h2>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {rekomendasi.map((o, i) => (
            <div key={o.slug} className={cn(i >= 2 && "hidden md:block")}>
              <KartuOrganisasi o={o} href={`/dashboard/organization/${o.slug}`} />
            </div>
          ))}
        </div>
        <Button href="/dashboard/organization" varian="link" ikonKanan={ArrowRight}>
          Lihat semua organisasi
        </Button>
      </section>

      <div className="grid gap-4 md:grid-cols-2">
        <EmptyState
          ikon={CalendarDays}
          judul="Agenda masih kosong"
          isi="Acara yang kamu daftar akan muncul di sini, lengkap dengan pengingat H-1."
          aksi={
            <Button href="/dashboard/events" varian="secondary" ukuran="s">
              Lihat acara minggu ini
            </Button>
          }
        />
        <EmptyState ikon={Receipt} judul="Belum ada tagihan" isi="Tagihan iuran muncul setelah pengajuan bergabungmu diterima organisasi." />
      </div>
    </IsiHalaman>
  );
}
