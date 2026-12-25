"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  CalendarCheck,
  CalendarDays,
  CalendarPlus,
  CheckCircle2,
  Clock,
  ExternalLink,
  LayoutList,
  Mail,
  MapPin,
  MessageCircle,
  RotateCcw,
  Ticket,
} from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Avatar, Foto, GrupAvatar } from "@/components/ui/Avatar";
import { BadgeStatus, LogoOrg, TagKategori } from "@/components/ui/Badge";
import { ChipFilter, ChipPilihan, FilterBar } from "@/components/ui/Filter";
import { Checkbox, Search } from "@/components/ui/Form";
import { Kalender, type ItemKalender } from "@/components/ui/Kalender";
import { BlokTanggal, Kartu, KartuAcara } from "@/components/ui/Kartu";
import { Riwayat } from "@/components/ui/Lainnya";
import { Modal } from "@/components/ui/Modal";
import { Breadcrumb, Segmented } from "@/components/ui/Navigasi";
import { EmptyState, KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { useToast } from "@/components/ui/Toast";
import { IsiHalaman, KepalaHalaman } from "@/components/shell/Mahasiswa";
import { usePersona } from "@/lib/persona";
import { formatAngka, keTanggal, tanggalPendek, tanggalPenuh } from "@/lib/format";
import { HARI_INI_ISO, hariIni } from "@/lib/hariIni";
import { useMuat } from "@/services/inti";
import { batalkanAcara, daftarAcara, useKeanggotaan, useRsvp } from "@/services/mahasiswa";
import { ACARA, hargaLabel, type Acara } from "@/data/acara";
import { KATEGORI_NAMA, cariOrganisasi, type Kategori } from "@/data/organisasi";
import type { Persona } from "@/data/persona";

/** Acara yang boleh dilihat persona: publik + internal milik organisasinya. */
function useAcaraTerlihat(persona: Persona | null) {
  const keanggotaan = useKeanggotaan(persona?.id);
  return useMemo(() => ACARA.filter((a) => a.visibilitas === "publik" || keanggotaan.some((k) => k.orgSlug === a.orgSlug)), [keanggotaan]);
}

const AKHIR_MINGGU = "2026-10-25";

/* ---------------- S12 · Daftar & kalender acara ---------------- */

export function DaftarAcara() {
  const { persona } = usePersona();
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { status, ulangi } = useMuat("acara");
  const terlihat = useAcaraTerlihat(persona);
  const rsvp = useRsvp(persona?.id);
  const [tampilan, setTampilan] = useState<"daftar" | "kalender">(sp.get("tampilan") === "kalender" ? "kalender" : "daftar");
  const [q, setQ] = useState("");
  const [kategori, setKategori] = useState<string[]>([]);
  const [gratis, setGratis] = useState(false);
  const [mingguIni, setMingguIni] = useState(false);
  const [kudaftar, setKudaftar] = useState(false);
  const [bulan, setBulan] = useState(() => new Date(hariIni().getFullYear(), hariIni().getMonth(), 1));
  const [terpilih, setTerpilih] = useState(HARI_INI_ISO);

  const gantiTampilan = (v: "daftar" | "kalender") => {
    setTampilan(v);
    router.replace(v === "kalender" ? `${pathname}?tampilan=kalender` : pathname, { scroll: false });
  };

  const hasil = useMemo(() => {
    const kata = q.trim().toLowerCase();
    return terlihat
      .filter((a) => !kata || [a.judul, a.penyelenggara, a.lokasi].some((t) => t.toLowerCase().includes(kata)))
      .filter((a) => !kategori.length || kategori.includes(a.kategori))
      .filter((a) => !gratis || a.harga === 0)
      .filter((a) => !mingguIni || (a.tanggal >= HARI_INI_ISO && a.tanggal <= AKHIR_MINGGU))
      .filter((a) => !kudaftar || rsvp.sudah(a.id))
      .sort((a, b) => a.tanggal.localeCompare(b.tanggal));
  }, [terlihat, q, kategori, gratis, mingguIni, kudaftar, rsvp]);

  const adaFilter = !!(q || kategori.length || gratis || mingguIni || kudaftar);
  const reset = () => {
    setQ("");
    setKategori([]);
    setGratis(false);
    setMingguIni(false);
    setKudaftar(false);
  };

  const akanDatang = hasil.filter((a) => a.tanggal >= HARI_INI_ISO);
  const kelompok: [string, Acara[]][] = [
    ["Minggu ini", akanDatang.filter((a) => a.tanggal <= AKHIR_MINGGU)],
    ["Akhir Oktober", akanDatang.filter((a) => a.tanggal > AKHIR_MINGGU && a.tanggal < "2026-11-01")],
    ["Awal November", akanDatang.filter((a) => a.tanggal >= "2026-11-01")],
  ];
  const lewat = hasil.filter((a) => a.tanggal < HARI_INI_ISO).reverse();

  const peta = useMemo(() => {
    const m: Record<string, ItemKalender[]> = {};
    for (const a of hasil) (m[a.tanggal] ??= []).push({ judul: a.judul, kategori: a.kategori, kudaftar: rsvp.sudah(a.id) });
    return m;
  }, [hasil, rsvp]);
  const diTanggal = hasil.filter((a) => a.tanggal === terpilih);
  const jumlahOrg = new Set(terlihat.map((a) => a.orgSlug)).size;

  return (
    <IsiHalaman lebar="7xl">
      <KepalaHalaman
        judul="Acara"
        deskripsi={`${terlihat.length} acara Oktober–November dari ${jumlahOrg} organisasi${rsvp.daftar.length ? ` · ${rsvp.daftar.length} sudah kamu daftar` : ""}`}
        aksi={
          <Segmented
            label="Tampilan acara"
            nilai={tampilan}
            onUbah={gantiTampilan}
            opsi={[
              { nilai: "daftar", label: "Daftar", ikon: LayoutList },
              { nilai: "kalender", label: "Kalender", ikon: CalendarDays },
            ]}
          />
        }
      />

      <div className="flex flex-col gap-3 rounded-xl border border-border-default bg-bg-surface p-3 md:flex-row md:items-center md:p-4">
        <Search nilai={q} onUbah={setQ} label="Cari acara" placeholder="Cari acara atau penyelenggara…" className="md:w-80" />
        <FilterBar>
          <ChipFilter aktif={mingguIni} onUbah={setMingguIni}>
            Minggu ini
          </ChipFilter>
          <ChipPilihan label="Kategori" opsi={(Object.keys(KATEGORI_NAMA) as Kategori[]).map((k) => ({ nilai: k, label: KATEGORI_NAMA[k] }))} terpilih={kategori} onUbah={setKategori} />
          <ChipFilter aktif={gratis} onUbah={setGratis}>
            Gratis
          </ChipFilter>
          <ChipFilter aktif={kudaftar} onUbah={setKudaftar} hitungan={rsvp.daftar.length}>
            Sudah kudaftar
          </ChipFilter>
          {adaFilter ? (
            <Button varian="link" ukuran="s" ikonKiri={RotateCcw} onClick={reset}>
              Reset
            </Button>
          ) : null}
        </FilterBar>
      </div>

      <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar tipe="kartu" baris={6} />}>
        {!hasil.length ? (
          <EmptyState
            tipe="pencarian"
            judul="Tidak ada acara yang cocok"
            isi="Coba kata kunci lain atau hapus sebagian filter."
            aksi={
              <Button varian="secondary" onClick={reset}>
                Hapus semua filter
              </Button>
            }
          />
        ) : tampilan === "kalender" ? (
          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
            <Kalender bulan={bulan} onGantiBulan={setBulan} terpilih={terpilih} onPilih={setTerpilih} hariIni={HARI_INI_ISO} acara={peta} />
            <section aria-labelledby="h-hari" aria-live="polite" className="space-y-3">
              <h2 id="h-hari" className="mt-heading-h4 text-text-heading">
                {tanggalPenuh(terpilih)}
              </h2>
              {diTanggal.length ? (
                diTanggal.map((a) => <KartuAcara key={a.id} a={a} href={`/dashboard/events/${a.id}`} terdaftar={rsvp.sudah(a.id)} />)
              ) : (
                <EmptyState ringkas judul="Tidak ada acara di tanggal ini" isi="Pilih tanggal yang bertanda titik." />
              )}
            </section>
          </div>
        ) : (
          <div className="space-y-8">
            {kelompok.map(([judul, daftar]) =>
              daftar.length ? (
                <section key={judul} aria-labelledby={"h-" + judul} className="space-y-3">
                  <h2 id={"h-" + judul} className="mt-heading-h3 text-text-heading">
                    {judul}
                  </h2>
                  <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                    {daftar.map((a) => (
                      <KartuAcara key={a.id} a={a} href={`/dashboard/events/${a.id}`} terdaftar={rsvp.sudah(a.id)} />
                    ))}
                  </div>
                </section>
              ) : null,
            )}
            {lewat.length ? (
              <details className="group rounded-xl border border-border-default bg-bg-surface p-4">
                <summary className="mt-body-m-strong flex min-h-11 cursor-pointer items-center text-text-primary">Sudah lewat · {lewat.length} acara</summary>
                <div className="mt-3 grid gap-4 opacity-80 md:grid-cols-2 xl:grid-cols-3">
                  {lewat.map((a) => (
                    <KartuAcara key={a.id} a={a} href={`/dashboard/events/${a.id}`} terdaftar={rsvp.sudah(a.id)} />
                  ))}
                </div>
              </details>
            ) : null}
          </div>
        )}
      </KeadaanMuat>
    </IsiHalaman>
  );
}

/* ---------------- S13 · Detail acara + RSVP ---------------- */

/** Ubah "09.00–15.00 WIB" → jam mulai/selesai (WIB = UTC+7) untuk berkas .ics. */
function waktuIcs(a: Acara) {
  const m = a.waktu.match(/(\d{2})\.(\d{2})(?:\s*[–-]\s*(\d{2})\.(\d{2}))?/);
  const d = keTanggal(a.tanggal);
  const jm = m ? Number(m[1]) : 8;
  const mm = m ? Number(m[2]) : 0;
  const js = m?.[3] ? Number(m[3]) : jm + 2;
  const ms = m?.[4] ? Number(m[4]) : mm;
  const f = (h: number, mi: number) => new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate(), h - 7, mi)).toISOString().replace(/[-:]/g, "").replace(/\.\d{3}/, "");
  return { mulai: f(jm, mm), selesai: f(js, ms) };
}

function unduhIcs(a: Acara) {
  const { mulai, selesai } = waktuIcs(a);
  const esc = (s: string) => s.replace(/[,;\\]/g, (c) => "\\" + c).replace(/\n/g, "\\n");
  const isi = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Mantra//Acara Kampus//ID",
    "BEGIN:VEVENT",
    `UID:${a.id}@mantra.contoh`,
    `DTSTAMP:${mulai}`,
    `DTSTART:${mulai}`,
    `DTEND:${selesai}`,
    `SUMMARY:${esc(a.judul)}`,
    `LOCATION:${esc(a.lokasi)}`,
    `DESCRIPTION:${esc(a.deskripsi)}`,
    "BEGIN:VALARM",
    "TRIGGER:-P1D",
    "ACTION:DISPLAY",
    `DESCRIPTION:${esc("Besok: " + a.judul)}`,
    "END:VALARM",
    "END:VEVENT",
    "END:VCALENDAR",
  ].join("\r\n");
  const url = URL.createObjectURL(new Blob([isi], { type: "text/calendar;charset=utf-8" }));
  const el = document.createElement("a");
  el.href = url;
  el.download = `${a.id}.ics`;
  el.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function DetailAcara({ a }: { a: Acara }) {
  const { persona } = usePersona();
  const toast = useToast();
  const keanggotaan = useKeanggotaan(persona?.id);
  const rsvp = useRsvp(persona?.id);
  const [modal, setModal] = useState(false);
  const [batal, setBatal] = useState(false);
  const [memuat, setMemuat] = useState(false);
  if (!persona) return null;

  const o = cariOrganisasi(a.orgSlug);
  const anggota = keanggotaan.some((k) => k.orgSlug === a.orgSlug);
  if (a.visibilitas === "internal" && !anggota)
    return (
      <IsiHalaman lebar="4xl">
        <h1 className="sr-only">{a.judul}</h1>
        <EmptyState judul="Acara ini khusus anggota" isi={`${a.judul} hanya terlihat oleh anggota ${a.penyelenggara}.`} aksi={<Button href="/dashboard/events">Lihat acara lain</Button>} />
      </IsiHalaman>
    );

  const sudah = rsvp.sudah(a.id);
  const r = rsvp.daftar.find((x) => x.acaraId === a.id);
  const terisi = a.terdaftar + (sudah ? 1 : 0);
  const sisa = a.kuota - terisi;
  const selesai = a.tanggal < HARI_INI_ISO;
  const penuh = sisa <= 0 && !sudah;
  const persen = Math.min(100, Math.round((terisi / a.kuota) * 100));
  const tutup = keTanggal(a.tanggal);
  tutup.setDate(tutup.getDate() - 1);
  const teman = persona.id !== "aulia" && a.orgSlug === "hmti" ? ["Sinta Puspita", "Anisa Fitri", "Yusuf Hakim", "Reza Maulana"] : [];

  const bagikanWa = () => {
    const url = `https://wa.me/?text=${encodeURIComponent(`${a.judul} · ${tanggalPenuh(a.tanggal)}, ${a.waktu} di ${a.lokasi}. Daftar di Mantra: ${window.location.href}`)}`;
    window.open(url, "_blank", "noopener");
  };
  const tambahKalender = () => {
    unduhIcs(a);
    toast({ judul: "Berkas kalender diunduh", isi: `Buka ${a.id}.ics untuk menambahkannya ke kalendermu.`, jenis: "info" });
  };
  const konfirmasiBatal = async () => {
    setMemuat(true);
    try {
      await batalkanAcara(persona.id, a.id);
      toast({ judul: "Pendaftaran dibatalkan", isi: "Kursimu dilepas untuk peserta lain.", jenis: "sukses" });
      setBatal(false);
    } catch {
      toast({ judul: "Gagal membatalkan", isi: "Coba lagi.", jenis: "galat" });
    } finally {
      setMemuat(false);
    }
  };

  return (
    <IsiHalaman lebar="7xl">
      <Breadcrumb item={[{ label: "Acara", href: "/dashboard/events" }, { label: a.judul }]} />
      <Foto rasio="21/9" keterangan={`Banner ${a.judul}`} className="max-h-72 rounded-xl" prioritas />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px] xl:gap-8">
        <div className="min-w-0 space-y-6">
          <div className="space-y-4">
            <div className="flex flex-wrap gap-2">
              <TagKategori kategori={a.kategori} />
              <BadgeStatus grup="waktu-acara" status={selesai ? "selesai" : a.tanggal === HARI_INI_ISO ? "berlangsung" : "akan-datang"} />
              <BadgeStatus grup="visibilitas-acara" status={a.visibilitas} />
            </div>
            <h1 className="mt-display-l text-balance text-text-heading-display">{a.judul}</h1>
            {o ? (
              <div className="flex items-center gap-3">
                <LogoOrg kategori={o.kategori} teks={o.logo} ukuran="s" />
                <div className="min-w-0">
                  <p className="mt-caption text-text-muted">Diselenggarakan oleh</p>
                  <Link href={`/dashboard/organization/${o.slug}`} className="mt-body-s-strong rounded-sm text-text-link hover:text-text-link-hover hover:underline">
                    {o.nama}
                  </Link>
                </div>
              </div>
            ) : null}
          </div>

          <Kartu as="section" aria-labelledby="h-tentang-acara" className="space-y-3 p-5 md:p-6">
            <h2 id="h-tentang-acara" className="mt-heading-h4 text-text-heading">
              Tentang acara
            </h2>
            <p className="mt-body-m text-text-primary">{a.deskripsi}</p>
            <p className="mt-body-s text-text-secondary">
              {a.mode} · {hargaLabel(a)} · kuota {formatAngka(a.kuota)} peserta
            </p>
          </Kartu>

          {a.agenda?.length ? (
            <Kartu as="section" aria-labelledby="h-susunan" className="space-y-3 p-5 md:p-6">
              <h2 id="h-susunan" className="mt-heading-h4 text-text-heading">
                Susunan acara
              </h2>
              <ol className="divide-y divide-border-subtle">
                {a.agenda.map(([j, t]) => (
                  <li key={j} className="flex gap-4 py-2.5">
                    <span className="mt-body-s-strong w-12 shrink-0 tabular-nums text-text-secondary">{j}</span>
                    <span className="mt-body-s text-text-primary">{t}</span>
                  </li>
                ))}
              </ol>
            </Kartu>
          ) : null}

          <Kartu as="section" aria-labelledby="h-lokasi" className="space-y-3 p-5 md:p-6">
            <h2 id="h-lokasi" className="mt-heading-h4 text-text-heading">
              Lokasi
            </h2>
            <p className="mt-body-m flex items-start gap-2 text-text-primary">
              <MapPin size={18} className="mt-0.5 shrink-0 text-text-muted" aria-hidden />
              {a.lokasi}
            </p>
            {a.mode === "Offline" ? (
              <Button
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(a.lokasi)}`}
                target="_blank"
                rel="noopener noreferrer"
                varian="link"
                ukuran="s"
                ikonKanan={ExternalLink}
              >
                Buka di Google Maps
              </Button>
            ) : (
              <p className="mt-caption text-text-secondary">Tautan ruang daring dikirim ke email peserta H-1.</p>
            )}
          </Kartu>

          {o?.kontak?.email ? (
            <Kartu as="section" aria-labelledby="h-narahubung" className="space-y-3 p-5 md:p-6">
              <h2 id="h-narahubung" className="mt-heading-h4 text-text-heading">
                Narahubung
              </h2>
              <p className="mt-body-m flex items-center gap-2 text-text-primary">
                <Mail size={18} className="shrink-0 text-text-muted" aria-hidden />
                <span className="break-all">{o.kontak.email}</span>
              </p>
            </Kartu>
          ) : null}
        </div>

        <aside aria-label="Pendaftaran acara" className="flex min-w-0 flex-col gap-4 max-xl:-order-1">
          <Kartu className="space-y-4 p-5 md:p-6">
            <dl className="space-y-3">
              {[
                [CalendarDays, "Tanggal", tanggalPenuh(a.tanggal)],
                [Clock, "Waktu", a.waktu],
                [Ticket, "Biaya", hargaLabel(a)],
              ].map(([I, l, v]) => {
                const Ikon = I as typeof Clock;
                return (
                  <div key={l as string} className="flex items-center gap-3">
                    <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-bg-surface-sunken text-text-secondary">
                      <Ikon size={18} aria-hidden />
                    </span>
                    <div className="min-w-0">
                      <dt className="mt-caption text-text-muted">{l as string}</dt>
                      <dd className="mt-body-m-strong text-text-primary">{v as string}</dd>
                    </div>
                  </div>
                );
              })}
            </dl>
            <div className="space-y-1.5">
              <div className="mt-caption flex justify-between text-text-secondary">
                <span className="text-text-muted">Kuota</span>
                <span>
                  {formatAngka(terisi)} / {formatAngka(a.kuota)} terisi
                </span>
              </div>
              <div className="h-2 overflow-hidden rounded-full bg-misc-skeleton" role="progressbar" aria-valuemin={0} aria-valuemax={a.kuota} aria-valuenow={terisi} aria-label="Kuota terisi">
                <div className="h-full rounded-full bg-action-primary" style={{ width: `${persen}%` }} />
              </div>
              {!selesai ? (
                <p className="mt-caption text-status-accent-text">
                  {penuh ? "Kuota penuh" : `Sisa ${formatAngka(sisa)} kursi`} · pendaftaran ditutup {tanggalPendek(tutup)}, 23.59 WIB
                </p>
              ) : null}
            </div>
            {selesai ? (
              <Button varian="secondary" penuh disabled>
                Acara sudah selesai
              </Button>
            ) : sudah ? (
              <Button varian="secondary" penuh disabled ikonKiri={CalendarCheck}>
                Kamu sudah terdaftar
              </Button>
            ) : (
              <Button penuh ikonKanan={ArrowRight} disabled={penuh} onClick={() => setModal(true)}>
                {penuh ? "Kuota penuh" : "Bergabung Acara"}
              </Button>
            )}
            <div className="grid gap-2 md:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
              <Button varian="secondary" ukuran="s" ikonKiri={CalendarPlus} onClick={tambahKalender} disabled={selesai}>
                Tambah ke Kalender
              </Button>
              <Button varian="secondary" ukuran="s" ikonKiri={MessageCircle} onClick={bagikanWa}>
                Bagikan ke WhatsApp
              </Button>
            </div>
            {teman.length ? (
              <div className="flex items-center gap-2">
                <GrupAvatar nama={teman} maks={4} />
                <p className="mt-caption text-text-secondary">Termasuk {teman.length - 1} temanmu dari HMTI</p>
              </div>
            ) : null}
          </Kartu>

          {sudah ? (
            <Kartu as="section" aria-labelledby="h-status-rsvp" className="space-y-4 p-5">
              <div className="flex items-center gap-2">
                <CheckCircle2 size={20} className="shrink-0 text-status-success-icon" aria-hidden />
                <h2 id="h-status-rsvp" className="mt-heading-h4 flex-1 text-status-success-text">
                  Kamu terdaftar
                </h2>
                <BadgeStatus grup="rsvp" status="terdaftar" />
              </div>
              <Riwayat
                langkah={[
                  { judul: "Terdaftar", ket: `Kursi ke-${formatAngka(terisi)} dari ${formatAngka(a.kuota)}`, waktu: r ? `Selesai · ${tanggalPendek(r.waktu)}` : "Selesai", status: "selesai" },
                  {
                    judul: "Pengingat H-1",
                    ket: r ? [r.pengingat.email && "email", r.pengingat.wa && "WhatsApp"].filter(Boolean).join(" dan ") || "Pengingat dimatikan" : undefined,
                    waktu: `${tanggalPenuh(tutup)} · 09.00 WIB`,
                    status: selesai ? "selesai" : "aktif",
                  },
                  { judul: "Hadir & registrasi ulang", ket: "Sebutkan nama atau NIM di meja panitia", waktu: `${tanggalPenuh(a.tanggal)} · ${a.waktu}`, status: "menunggu" },
                ]}
              />
              {!selesai ? (
                <Button varian="link" ukuran="s" onClick={() => setBatal(true)}>
                  Batalkan pendaftaran
                </Button>
              ) : null}
            </Kartu>
          ) : null}
        </aside>
      </div>

      {modal ? <ModalRsvp a={a} p={persona} sisa={sisa} onTutup={() => setModal(false)} /> : null}

      <Modal
        buka={batal}
        onTutup={() => setBatal(false)}
        judul="Batalkan pendaftaran acara?"
        hpPenuh={false}
        kaki={
          <>
            <Button varian="secondary" onClick={() => setBatal(false)}>
              Tetap ikut
            </Button>
            <Button varian="danger" memuat={memuat} onClick={konfirmasiBatal}>
              Batalkan pendaftaran
            </Button>
          </>
        }
      >
        <p className="mt-body-m text-text-primary">Kursimu di {a.judul} akan dilepas dan pengingat H-1 tidak dikirim. Kamu bisa mendaftar lagi selama kuota masih ada.</p>
      </Modal>
    </IsiHalaman>
  );
}

/* ---------- S13b · pop-up daftar acara ---------- */

function ModalRsvp({ a, p, sisa, onTutup }: { a: Acara; p: Persona; sisa: number; onTutup: () => void }) {
  const toast = useToast();
  const [email, setEmail] = useState(true);
  const [wa, setWa] = useState(false);
  const [kirim, setKirim] = useState(false);
  const konfirmasi = async () => {
    setKirim(true);
    try {
      await daftarAcara(p.id, a.id, { email, wa });
      toast({ judul: `Kamu terdaftar di ${a.judul}`, isi: email || wa ? "Pengingat H-1 akan dikirim." : "Pengingat H-1 dimatikan.", jenis: "sukses" });
      onTutup();
    } catch {
      toast({ judul: "Pendaftaran gagal", isi: "Periksa koneksi lalu coba lagi.", jenis: "galat" });
    } finally {
      setKirim(false);
    }
  };
  return (
    <Modal
      buka
      onTutup={onTutup}
      judul={`Daftar ke ${a.judul}`}
      kaki={
        <>
          <Button varian="secondary" onClick={onTutup}>
            Batal
          </Button>
          <Button ikonKanan={ArrowRight} memuat={kirim} onClick={konfirmasi}>
            Konfirmasi pendaftaran
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <div className="flex gap-3 rounded-xl border border-border-default p-4">
          <BlokTanggal iso={a.tanggal} />
          <div className="min-w-0 space-y-1">
            <p className="mt-body-m-strong text-text-primary">{a.judul}</p>
            <p className="mt-caption text-text-secondary">
              {tanggalPenuh(a.tanggal)}, {a.waktu} · {a.lokasi}
            </p>
            <p className="mt-caption text-status-accent-text">
              {hargaLabel(a)} · sisa {formatAngka(sisa)} kursi
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3 rounded-lg bg-bg-surface-sunken p-4">
          <Avatar nama={p.nama} />
          <div className="min-w-0">
            <p className="mt-body-s-strong text-text-primary">{p.nama}</p>
            <p className="mt-caption text-text-secondary">
              NIM {p.nim} · {p.prodi}
            </p>
          </div>
        </div>
        <fieldset>
          <legend className="mt-body-s-strong text-text-primary">Pengingat H-1</legend>
          <Checkbox centang={email} onUbah={setEmail} label="Ingatkan saya H-1 lewat email kampus" />
          <Checkbox centang={wa} onUbah={setWa} label="Ingatkan juga lewat WhatsApp" keterangan="Ke nomor di profil akunmu · saya setuju menerima pesan dari Mantra" />
        </fieldset>
        <p className="mt-caption text-text-secondary">Saat hari-H cukup sebutkan nama atau NIM di meja registrasi.</p>
      </div>
    </Modal>
  );
}
