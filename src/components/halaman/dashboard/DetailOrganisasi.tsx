"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, AtSign, Bell, BellRing, Clock, FileClock, LayoutDashboard, Mail, MapPin, Send, Share2, ShieldCheck, UserPlus } from "lucide-react";
import { Button, IconButton } from "@/components/ui/Button";
import { Avatar, Foto } from "@/components/ui/Avatar";
import { Badge, BadgeStatus, ChipPeran, LogoOrg } from "@/components/ui/Badge";
import { Checkbox, Field, Input, RingkasanError, Select, Textarea } from "@/components/ui/Form";
import { Kartu, KartuAcara, KartuArtikel } from "@/components/ui/Kartu";
import { Riwayat, UnggahBerkas, type LangkahRiwayat } from "@/components/ui/Lainnya";
import { Modal } from "@/components/ui/Modal";
import { Breadcrumb, Tab } from "@/components/ui/Navigasi";
import { EmptyState } from "@/components/ui/Status";
import { useToast } from "@/components/ui/Toast";
import { IsiHalaman } from "@/components/shell/Mahasiswa";
import { usePersona } from "@/lib/persona";
import { cn } from "@/lib/utils";
import { rupiah, tanggalPendek } from "@/lib/format";
import { ajukanBergabung, batalkanPengajuan, useIkutiKabar, useKeanggotaan, usePengajuanSaya, type Pengajuan } from "@/services/mahasiswa";
import { useDivisi, useFormPendaftaran, usePengaturanIuran } from "@/services/workspace";
import { ACARA } from "@/data/acara";
import { ARTIKEL } from "@/data/artikel";
import { HARI_INI_ISO } from "@/lib/hariIni";
import type { Organisasi } from "@/data/organisasi";
import type { Pertanyaan } from "@/data/workspace";
import type { Persona } from "@/data/persona";

const TAB = [
  { id: "tentang", label: "Tentang organisasi" },
  { id: "pengurus", label: "Kepengurusan" },
  { id: "acara", label: "Acara" },
  { id: "artikel", label: "Artikel" },
];

/** S07 (belum anggota) · S07b (pop-up ajukan) · S07c (pengajuan ditinjau). Anggota diarahkan ke dashboard organisasinya. */
export function DetailOrganisasiMhs({ o }: { o: Organisasi }) {
  const { persona } = usePersona();
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const sp = useSearchParams();
  const keanggotaan = useKeanggotaan(persona?.id);
  const anggota = keanggotaan.find((k) => k.orgSlug === o.slug);
  const pengajuan = usePengajuanSaya(persona?.id, o.slug)[0];
  const [form] = useFormPendaftaran(o.slug);
  const [diikuti, aturDiikuti] = useIkutiKabar();
  const [tab, setTab] = useState("tentang");
  const dibuka = o.pendaftaran.status !== "ditutup" && (o.slug !== "hmti" || form.dibuka);
  const bisaAjukan = !anggota && !pengajuan && dibuka;
  const [modal, setModal] = useState<boolean>(() => sp.get("gabung") === "1" && bisaAjukan);
  const [batal, setBatal] = useState(false);
  const [memuatBatal, setMemuatBatal] = useState(false);
  const ikut = diikuti.includes(o.slug);

  if (!persona) return null;

  const tutupModal = () => {
    setModal(false);
    if (sp.get("gabung")) router.replace(pathname, { scroll: false });
  };
  const bagikan = async () => {
    const url = `${window.location.origin}/organization/${o.slug}`;
    try {
      if (navigator.share) await navigator.share({ title: o.nama, url });
      else {
        await navigator.clipboard.writeText(url);
        toast({ judul: "Tautan web organisasi disalin", jenis: "sukses" });
      }
    } catch {
      /* dibatalkan pengguna */
    }
  };
  const toggleIkuti = () => {
    aturDiikuti((d) => (ikut ? d.filter((x) => x !== o.slug) : [...d, o.slug]));
    toast({ judul: ikut ? `Berhenti mengikuti ${o.singkatan}` : `Kamu mengikuti kabar ${o.singkatan}`, isi: ikut ? undefined : "Acara & artikel barunya muncul di notifikasimu.", jenis: "sukses" });
  };
  const konfirmasiBatal = async () => {
    if (!pengajuan) return;
    setMemuatBatal(true);
    try {
      await batalkanPengajuan(pengajuan.id);
      toast({ judul: "Pengajuan dibatalkan", isi: `Kamu bisa mengajukan lagi selama pendaftaran ${o.singkatan} dibuka.`, jenis: "sukses" });
      setBatal(false);
    } finally {
      setMemuatBatal(false);
    }
  };

  const acara = ACARA.filter((a) => a.orgSlug === o.slug && a.visibilitas === "publik" && a.tanggal >= HARI_INI_ISO);
  const artikel = ARTIKEL.filter((a) => a.orgSlug === o.slug);

  return (
    <IsiHalaman lebar="7xl">
      <Breadcrumb item={[{ label: "Organisasi", href: "/dashboard/organization" }, { label: o.singkatan }]} />

      <header className="space-y-5">
        <Foto rasio="21/9" keterangan={`Banner ${o.singkatan}: kegiatan anggota (diunggah pengurus)`} className="max-h-60 rounded-xl" prioritas />
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:gap-5">
          <LogoOrg kategori={o.kategori} teks={o.logo} ukuran="xl" className="border border-border-default" />
          <div className="min-w-0 flex-1 space-y-1.5">
            <Badge nada="success" ikon={ShieldCheck}>
              Terverifikasi Pusat Kemahasiswaan
            </Badge>
            <h1 className="mt-heading-h1 text-text-heading">{o.nama}</h1>
            <p className="mt-body-m text-text-secondary">
              {o.fakultas} · Berdiri sejak {o.berdiri} · {o.anggota} anggota aktif
            </p>
          </div>
          <div className="flex items-center gap-2">
            <IconButton ikon={Share2} label={`Bagikan web ${o.singkatan}`} varian="secondary" onClick={bagikan} />
            {anggota ? (
              <Button href={`/dashboard/organization/${o.slug}/menu`} ikonKiri={LayoutDashboard} className="flex-1 md:flex-none">
                Buka dashboard {o.singkatan}
              </Button>
            ) : pengajuan ? (
              <BadgeStatus grup="keanggotaan" status="menunggu" label={pengajuan.status === "wawancara" ? "Diundang wawancara" : "Pengajuan ditinjau"} />
            ) : (
              <>
                <Button varian="secondary" ikonKiri={ikut ? BellRing : Bell} aria-pressed={ikut} onClick={toggleIkuti}>
                  {ikut ? "Diikuti" : "Ikuti"}
                </Button>
                {dibuka ? (
                  <Button ikonKiri={UserPlus} onClick={() => setModal(true)} className="flex-1 md:flex-none">
                    Ajukan bergabung
                  </Button>
                ) : null}
              </>
            )}
          </div>
        </div>
      </header>

      <Tab label={`Bagian ${o.singkatan}`} item={TAB} aktif={tab} onPilih={setTab} />

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <aside aria-label="Pendaftaran & kontak" className="flex min-w-0 flex-col gap-4 xl:order-2">
          <BlokPendaftaran o={o} anggota={anggota ? { jabatan: anggota.jabatan, warna: anggota.warnaPeran } : undefined} pengajuan={pengajuan} dibuka={dibuka} tahap={form.tahap} onAjukan={() => setModal(true)} onBatal={() => setBatal(true)} />
          <Kartu className="space-y-3 p-5">
            <h2 className="mt-heading-h4 text-text-heading">Kepengurusan {o.kabinet?.match(/\d{4}\/\d{4}/)?.[0] ?? "periode aktif"}</h2>
            {(o.pengurus ?? []).slice(0, 2).map((x) => (
              <div key={x.nama}>
                <p className="mt-caption text-text-muted">{x.jabatan}</p>
                <p className="mt-body-m-strong text-text-primary">{x.nama}</p>
              </div>
            ))}
            {o.kabinet ? (
              <div>
                <p className="mt-caption text-text-muted">Kabinet</p>
                <p className="mt-body-m-strong text-text-primary">{o.kabinet}</p>
              </div>
            ) : null}
          </Kartu>
          {o.kontak ? (
            <Kartu className="space-y-3 p-5">
              <h2 className="mt-heading-h4 text-text-heading">Terhubung dengan kami</h2>
              {[
                [Mail, "Email organisasi", o.kontak.email],
                [AtSign, "Instagram", o.kontak.instagram],
                [MapPin, "Sekretariat", o.kontak.sekretariat],
              ]
                .filter(([, , v]) => v)
                .map(([I, l, v]) => {
                  const Ikon = I as typeof Mail;
                  return (
                    <div key={l as string} className="flex items-start gap-3">
                      <Ikon size={18} className="mt-0.5 shrink-0 text-text-muted" aria-hidden />
                      <div className="min-w-0">
                        <p className="mt-caption text-text-muted">{l as string}</p>
                        <p className="mt-body-m-strong break-words text-text-primary">{v as string}</p>
                      </div>
                    </div>
                  );
                })}
            </Kartu>
          ) : null}
        </aside>

        <div className="min-w-0 space-y-6 xl:order-1">
          {tab === "tentang" ? (
            <>
              <Kartu as="section" aria-labelledby="h-tentang" className="space-y-4 p-5 md:p-6">
                <h2 id="h-tentang" className="mt-heading-h3 text-text-heading">
                  Tentang {o.singkatan}
                </h2>
                <p className="mt-body-m text-text-primary">{o.deskripsi}</p>
                {o.visi ? (
                  <div className="space-y-1">
                    <h3 className="mt-heading-h4 text-text-heading">Visi</h3>
                    <p className="mt-body-m text-text-secondary">{o.visi}</p>
                  </div>
                ) : null}
                {o.misi?.length ? (
                  <div className="space-y-1">
                    <h3 className="mt-heading-h4 text-text-heading">Misi</h3>
                    <ul className="mt-body-m list-disc space-y-1 pl-5 text-text-primary">
                      {o.misi.map((m) => (
                        <li key={m}>{m}</li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </Kartu>
              <Kartu as="section" aria-labelledby="h-kegiatan" className="space-y-4 p-5 md:p-6">
                <div className="flex items-center gap-2">
                  <h2 id="h-kegiatan" className="mt-heading-h4 flex-1 text-text-heading">
                    Kegiatan terdekat
                  </h2>
                  <Button varian="link" ukuran="s" ikonKanan={ArrowRight} onClick={() => setTab("acara")}>
                    Semua acara
                  </Button>
                </div>
                {acara[0] ? <KartuAcara a={acara[0]} href={`/dashboard/events/${acara[0].id}`} /> : <p className="mt-body-s text-text-secondary">Belum ada acara publik terjadwal.</p>}
              </Kartu>
            </>
          ) : tab === "pengurus" ? (
            <Kepengurusan o={o} />
          ) : tab === "acara" ? (
            acara.length ? (
              <div className="grid gap-4 md:grid-cols-2">
                {acara.map((a) => (
                  <KartuAcara key={a.id} a={a} href={`/dashboard/events/${a.id}`} />
                ))}
              </div>
            ) : (
              <EmptyState judul="Belum ada acara publik" isi={`Acara ${o.singkatan} yang terbuka untuk umum akan muncul di sini.`} />
            )
          ) : artikel.length ? (
            <div className="space-y-5">
              {artikel.map((a) => (
                <KartuArtikel key={a.slug} a={a} href={`/blog/${a.slug}`} />
              ))}
            </div>
          ) : (
            <EmptyState judul="Belum ada artikel" isi={`${o.singkatan} belum menerbitkan artikel di Blog kampus.`} />
          )}
        </div>
      </div>

      {bisaAjukan || modal ? <ModalGabung o={o} p={persona} buka={modal} onTutup={tutupModal} /> : null}

      <Modal
        buka={batal}
        onTutup={() => setBatal(false)}
        judul="Batalkan pengajuan?"
        hpPenuh={false}
        kaki={
          <>
            <Button varian="secondary" onClick={() => setBatal(false)}>
              Tetap ajukan
            </Button>
            <Button varian="danger" memuat={memuatBatal} onClick={konfirmasiBatal}>
              Batalkan pengajuan
            </Button>
          </>
        }
      >
        <p className="mt-body-m text-text-primary">
          Pengajuanmu ke {o.singkatan} akan ditarik dan pengurus tidak lagi melihatnya. Kamu bisa mengajukan lagi selama pendaftaran masih dibuka.
        </p>
      </Modal>
    </IsiHalaman>
  );
}

function BlokPendaftaran({
  o,
  anggota,
  pengajuan,
  dibuka,
  tahap,
  onAjukan,
  onBatal,
}: {
  o: Organisasi;
  anggota?: { jabatan: string; warna: number };
  pengajuan?: Pengajuan;
  dibuka: boolean;
  tahap: string;
  onAjukan: () => void;
  onBatal: () => void;
}) {
  if (anggota)
    return (
      <Kartu className="space-y-3 p-5">
        <p className="mt-body-m-strong text-text-primary">Kamu anggota {o.singkatan}</p>
        <ChipPeran nama={anggota.jabatan} warna={anggota.warna} />
        <Button href={`/dashboard/organization/${o.slug}/menu`} varian="secondary" penuh ikonKanan={ArrowRight}>
          Buka dashboard organisasi
        </Button>
      </Kartu>
    );

  if (pengajuan) {
    const wawancara = pengajuan.status === "wawancara";
    const ditolak = pengajuan.status === "ditolak";
    const langkah: LangkahRiwayat[] = [
      { judul: "Pengajuan dikirim", ket: `Pilihan: Divisi ${pengajuan.divisi}`, waktu: `Selesai · ${tanggalPendek(pengajuan.diajukan)}`, status: "selesai" },
      {
        judul: `Ditinjau sekretaris ${o.singkatan}`,
        ket: ditolak ? "Pengajuan belum diterima periode ini" : "Mungkin diminta wawancara singkat",
        waktu: ditolak ? `Selesai · ${tanggalPendek(pengajuan.diperbarui ?? pengajuan.diajukan)}` : wawancara ? "Selesai" : "Sedang berjalan · 2–3 hari kerja",
        status: ditolak ? "gagal" : wawancara ? "selesai" : "aktif",
      },
      ...(tahap === "tinjau-wawancara"
        ? [{ judul: "Wawancara singkat", ket: "Jadwal dikirim lewat notifikasi Mantra", waktu: wawancara ? "Menunggu jadwalmu" : undefined, status: (wawancara ? "aktif" : "menunggu") as LangkahRiwayat["status"] }]
        : []),
      { judul: `Diterima & masuk dashboard ${o.singkatan}`, ket: "Tagihan iuran pertama terbit setelah diterima", waktu: "Setelah disetujui", status: "menunggu" },
    ];
    return (
      <>
        <section aria-labelledby="h-pengajuan" className="space-y-2 rounded-xl border border-status-accent-border bg-status-accent-bg p-5">
          <div className="flex items-center gap-2 text-status-accent-text">
            <FileClock size={18} className="shrink-0 text-status-accent-icon" aria-hidden />
            <h2 id="h-pengajuan" className="mt-body-m-strong">
              {ditolak ? "Pengajuanmu belum diterima" : wawancara ? "Kamu diundang wawancara" : "Pengajuanmu sedang ditinjau"}
            </h2>
          </div>
          <p className="mt-caption text-status-accent-text">
            Dikirim {tanggalPendek(pengajuan.diajukan)} · pilihan: Divisi {pengajuan.divisi}
          </p>
          {!ditolak ? (
            <Button varian="ghost" ukuran="s" onClick={onBatal}>
              Batalkan pengajuan
            </Button>
          ) : null}
        </section>
        <Kartu as="section" aria-labelledby="h-progres" className="space-y-4 p-5">
          <h2 id="h-progres" className="mt-heading-h4 text-text-heading">
            Progres pendaftaran
          </h2>
          <Riwayat langkah={langkah} />
        </Kartu>
      </>
    );
  }

  if (!dibuka)
    return (
      <Kartu className="space-y-2 p-5">
        <p className="mt-body-m-strong text-text-primary">Pendaftaran anggota ditutup</p>
        <p className="mt-caption text-text-secondary">Ikuti kabar {o.singkatan} untuk tahu saat pendaftaran berikutnya dibuka.</p>
      </Kartu>
    );

  return (
    <section aria-labelledby="h-daftar" className="space-y-3 rounded-xl border border-status-accent-border bg-status-accent-bg p-5">
      <div className="flex items-center gap-2 text-status-accent-text">
        <UserPlus size={18} className="shrink-0 text-status-accent-icon" aria-hidden />
        <h2 id="h-daftar" className="mt-body-m-strong">
          {o.pendaftaran.status === "audisi" ? o.pendaftaran.label : "Pendaftaran anggota dibuka"}
        </h2>
      </div>
      <p className={cn("mt-caption flex items-center gap-1", o.pendaftaran.sisaHari !== undefined && o.pendaftaran.sisaHari <= 10 ? "text-status-warning-text" : "text-status-accent-text")}>
        {o.pendaftaran.sisaHari !== undefined ? <Clock size={12} aria-hidden /> : null}
        {o.pendaftaran.label} · ditutup otomatis bila kuota divisi penuh
      </p>
      <Button ikonKiri={UserPlus} penuh onClick={onAjukan}>
        Ajukan bergabung
      </Button>
    </section>
  );
}

function Kepengurusan({ o }: { o: Organisasi }) {
  const [divisi] = useDivisi(o.slug);
  const daftarDivisi = o.slug === "hmti" ? divisi : (o.divisi ?? []);
  return (
    <div className="space-y-6">
      <Kartu as="section" aria-labelledby="h-inti" className="space-y-4 p-5 md:p-6">
        <h2 id="h-inti" className="mt-heading-h3 text-text-heading">
          Pengurus inti
        </h2>
        {o.pengurus?.length ? (
          <ul className="grid gap-4 md:grid-cols-2">
            {o.pengurus.map((x) => (
              <li key={x.nama} className="flex items-center gap-3">
                <Avatar nama={x.nama} ukuran="l" />
                <div className="min-w-0">
                  <p className="mt-body-m-strong text-text-primary">{x.nama}</p>
                  <p className="mt-caption text-text-secondary">
                    {x.jabatan} · angkatan {x.angkatan}
                  </p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="mt-body-s text-text-secondary">Susunan pengurus belum diumumkan.</p>
        )}
      </Kartu>
      {daftarDivisi.length ? (
        <section aria-labelledby="h-divisi" className="space-y-3">
          <h2 id="h-divisi" className="mt-heading-h3 text-text-heading">
            Divisi
          </h2>
          <div className="grid gap-4 md:grid-cols-2">
            {daftarDivisi.map((d) => (
              <Kartu key={d.nama} className="space-y-1.5 p-4">
                <h3 className="mt-heading-h4 text-text-heading">{d.nama}</h3>
                <p className="mt-body-s text-text-secondary">{d.deskripsi}</p>
                <p className="mt-caption text-text-muted">
                  Kepala: {d.kepala} · {d.anggota} anggota
                </p>
              </Kartu>
            ))}
          </div>
        </section>
      ) : null}
    </div>
  );
}

/* ---------- S07b · pop-up ajukan bergabung ---------- */

function ModalGabung({ o, p, buka, onTutup }: { o: Organisasi; p: Persona; buka: boolean; onTutup: () => void }) {
  const toast = useToast();
  const [form] = useFormPendaftaran(o.slug);
  const [divisiHmti] = useDivisi(o.slug);
  const [iuran] = usePengaturanIuran(o.slug);
  const hmti = o.slug === "hmti";
  const namaDivisi = (hmti ? divisiHmti : (o.divisi ?? [])).map((d) => d.nama);
  const pertanyaan: Pertanyaan[] = hmti
    ? form.pertanyaan.map((q) =>
        q.sinkronDivisi ? { ...q, opsi: namaDivisi } : q.id === "q-iuran" ? { ...q, opsi: [`Saya bersedia membayar iuran anggota ${rupiah(iuran.nominal)} per bulan setelah diterima.`] } : q,
      )
    : [
        ...(namaDivisi.length ? [{ id: "q-divisi", judul: "Divisi pilihan", jenis: "pilihan" as const, wajib: true, opsi: namaDivisi }] : []),
        { id: "q-alasan", judul: "Kenapa ingin bergabung?", jenis: "paragraf", wajib: true, bantuan: "Maks. 500 karakter" },
        { id: "q-portofolio", judul: "Tautan portofolio", jenis: "singkat", wajib: false, bantuan: "Opsional" },
      ];
  const [jawab, setJawab] = useState<Record<string, string | boolean | string[]>>(() => ({ "q-divisi": namaDivisi[0] ?? "" }));
  const [galat, setGalat] = useState<{ id: string; pesan: string }[]>([]);
  const [kirim, setKirim] = useState(false);
  const err = (id: string) => galat.find((g) => g.id === "f-" + id)?.pesan;

  const kirimkan = async () => {
    const g: { id: string; pesan: string }[] = [];
    for (const q of pertanyaan) {
      const v = jawab[q.id];
      const kosong = v === undefined || v === "" || v === false || (Array.isArray(v) && !v.length);
      if (q.jenis === "bagian") continue;
      if (q.wajib && kosong) g.push({ id: "f-" + q.id, pesan: q.jenis === "centang" ? `Centang persetujuan: ${q.judul.toLowerCase()}.` : `Isi "${q.judul}".` });
      if (q.jenis === "paragraf" && typeof v === "string" && v.length > 500) g.push({ id: "f-" + q.id, pesan: `"${q.judul}" maksimal 500 karakter.` });
      if (q.id === "q-portofolio" && typeof v === "string" && v && !/^(https?:\/\/)?[\w.-]+\.[a-z]{2,}(\/.*)?$/i.test(v)) g.push({ id: "f-" + q.id, pesan: "Tautan portofolio belum valid, contoh: github.com/namamu." });
    }
    setGalat(g);
    if (g.length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>('[role="dialog"] [role="alert"]')?.focus());
      return;
    }
    setKirim(true);
    try {
      await ajukanBergabung({
        persona: p.id,
        orgSlug: o.slug,
        divisi: String(jawab["q-divisi"] || "Umum"),
        alasan: String(jawab["q-alasan"] ?? ""),
        portofolio: jawab["q-portofolio"] ? String(jawab["q-portofolio"]) : undefined,
      });
      toast({ judul: "Pengajuan terkirim", isi: `Pengurus ${o.singkatan} meninjau dalam 2–3 hari kerja. Statusnya bisa kamu pantau di sini.`, jenis: "sukses" });
      onTutup();
    } catch {
      toast({ judul: "Pengajuan gagal dikirim", isi: "Periksa koneksi lalu coba lagi.", jenis: "galat" });
    } finally {
      setKirim(false);
    }
  };

  return (
    <Modal
      buka={buka}
      onTutup={onTutup}
      lebar="l"
      judul={`Ajukan bergabung ke ${o.singkatan}`}
      deskripsi="Data diri diambil dari akunmu. Periksa sebelum mengirim."
      kaki={
        <>
          <Button varian="secondary" onClick={onTutup}>
            Batal
          </Button>
          <Button ikonKanan={Send} memuat={kirim} onClick={kirimkan}>
            Kirim pengajuan
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <RingkasanError galat={galat} />
        <div className="flex items-center gap-3 rounded-lg bg-bg-surface-sunken p-4">
          <Avatar nama={p.nama} ukuran="m" />
          <div className="min-w-0">
            <p className="mt-body-s-strong text-text-primary">{p.nama}</p>
            <p className="mt-caption break-words text-text-secondary">
              NIM {p.nim} · {p.prodi} · Angkatan {p.angkatan} · {p.email}
            </p>
          </div>
        </div>
        {pertanyaan.map((q) => {
          const id = "f-" + q.id;
          const v = jawab[q.id];
          const atur = (x: string | boolean | string[]) => setJawab((s) => ({ ...s, [q.id]: x }));
          if (q.jenis === "bagian")
            return (
              <div key={q.id} className="border-t border-border-default pt-4">
                <h3 className="mt-heading-h4 text-text-heading">{q.judul}</h3>
                {q.bantuan ? <p className="mt-body-s mt-1 text-text-secondary">{q.bantuan}</p> : null}
              </div>
            );
          if (q.jenis === "centang" && (q.opsi?.length ?? 0) > 1) {
            const pilih = Array.isArray(v) ? v : [];
            return (
              <fieldset key={q.id} id={id} className="min-w-0">
                <legend className="mt-body-s-strong text-text-primary">
                  {q.judul}
                  {q.wajib ? <span className="text-status-danger-text" aria-hidden> *</span> : null}
                </legend>
                {q.opsi!.map((op) => (
                  <Checkbox key={op} centang={pilih.includes(op)} onUbah={(c) => atur(c ? [...pilih, op] : pilih.filter((x) => x !== op))} label={op} invalid={!!err(q.id)} />
                ))}
                {err(q.id) ? <p className="mt-caption text-status-danger-text">{err(q.id)}</p> : null}
              </fieldset>
            );
          }
          if (q.jenis === "centang")
            return (
              <div key={q.id} id={id} className="rounded-lg bg-status-accent-bg px-4 py-1">
                <Checkbox centang={!!v} onUbah={atur} label={q.opsi?.[0] ?? q.judul} invalid={!!err(q.id)} />
                {err(q.id) ? <p className="mt-caption pb-2 text-status-danger-text">{err(q.id)}</p> : null}
              </div>
            );
          if (q.jenis === "unggah")
            return (
              <div key={q.id} id={id}>
                <UnggahBerkas label={q.judul} berkas={(v as string[]) ?? []} onUbah={atur} error={err(q.id)} />
              </div>
            );
          return (
            <Field
              key={q.id}
              id={id}
              label={q.judul + (q.wajib ? "" : " (opsional)")}
              wajib={q.wajib}
              bantuan={q.jenis === "paragraf" ? undefined : q.bantuan}
              maks={q.jenis === "paragraf" ? 500 : undefined}
              panjang={typeof v === "string" ? v.length : 0}
              error={err(q.id)}
            >
              {(f) =>
                q.jenis === "pilihan" ? (
                  <Select id={f.id} aria-describedby={f.describedBy} invalid={f.invalid} value={String(v ?? "")} onChange={(e) => atur(e.target.value)}>
                    {(q.opsi ?? []).map((x) => (
                      <option key={x}>{x}</option>
                    ))}
                  </Select>
                ) : q.jenis === "paragraf" ? (
                  <Textarea id={f.id} aria-describedby={f.describedBy} invalid={f.invalid} rows={4} value={String(v ?? "")} onChange={(e) => atur(e.target.value)} />
                ) : (
                  <Input id={f.id} aria-describedby={f.describedBy} invalid={f.invalid} value={String(v ?? "")} onChange={(e) => atur(e.target.value)} placeholder={q.id === "q-portofolio" ? "github.com/…" : undefined} inputMode={q.id === "q-portofolio" ? "url" : undefined} />
                )
              }
            </Field>
          );
        })}
      </div>
    </Modal>
  );
}
