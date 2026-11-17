"use client";

import { useState } from "react";
import { CalendarDays, Check, FileText, KeyRound, Megaphone, Receipt, Send, Upload, UserPlus, Users, Wallet, X } from "lucide-react";
import { GrupAvatar } from "@/components/ui/Avatar";
import { BadgeStatus, ChipPeran } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Blok, BlokTanggal, Stat } from "@/components/ui/Kartu";
import { EmptyState, KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { useToast } from "@/components/ui/Toast";
import { useWorkspace } from "@/components/shell/Workspace";
import { ModalUnggahBukti } from "@/components/halaman/dashboard/ModalUnggahBukti";
import { rupiah, selisihHari, tanggalPendek, tanggalPenuh, formatAngka } from "@/lib/format";
import { useMuat } from "@/services/inti";
import {
  namaBulanTagihan,
  putuskanPendaftar,
  useAgenda,
  useAnggota,
  useBukti,
  useDokumen,
  useIuranSaya,
  usePendaftar,
  usePengumuman,
  useTransaksi,
} from "@/services/workspace";
import { DEFINISI_IZIN, type Pendaftar, type TagihanIuran } from "@/data/workspace";
import { ModalTulisPengumuman } from "./Pengumuman";
import { agendaTerlihat, akanDatang, untukSaya } from "./Bersama";

/** S08 Ringkasan anggota · S09 Ringkasan pengurus. */
export function HalamanRingkasan() {
  const w = useWorkspace();
  const { status, ulangi } = useMuat("ringkasan-" + w.slug);
  return (
    <div className="space-y-5">
      <h2 className="sr-only">Ringkasan</h2>
      <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar tipe="stat" />}>
        {w.pengurus ? <RingkasanPengurus /> : <RingkasanAnggota />}
      </KeadaanMuat>
    </div>
  );
}

function BlokPengumuman() {
  const w = useWorkspace();
  const pg = usePengumuman(w.slug, w.persona.id);
  const daftar = pg.daftar.filter((p) => untukSaya(p, w.keanggotaan, w.pengurus) && !p.jadwal).slice(0, 3);
  return (
    <Blok judul="Pengumuman terbaru" ikon={Megaphone} idJudul="rs-pg" tautan={{ label: "Lihat semua", href: `${w.base}/announcements` }}>
      {daftar.length ? (
        <ul className="divide-y divide-border-default">
          {daftar.map((p) => (
            <li key={p.id} className="flex gap-3 py-3 first:pt-0 last:pb-0">
              <span className={pg.dibaca(p.id) ? "mt-2 size-2 shrink-0" : "mt-2 size-2 shrink-0 rounded-full bg-misc-unread-dot"} aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="mt-body-s-strong line-clamp-2 text-text-primary">
                  {p.judul}
                  {!pg.dibaca(p.id) ? <span className="sr-only"> (belum dibaca)</span> : null}
                </p>
                <p className="mt-caption mt-0.5 flex flex-wrap items-center gap-1.5 text-text-muted">
                  {p.penulis} <ChipPeran nama={p.peranPenulis} warna={p.warnaPeran} /> · {p.waktu}
                </p>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState ringkas ikon={Megaphone} judul="Belum ada pengumuman" />
      )}
    </Blok>
  );
}

function BlokAgenda({ judul = "Agenda & tugas panitia" }: { judul?: string }) {
  const w = useWorkspace();
  const agenda = useAgenda(w.slug)
    .filter((a) => agendaTerlihat(a, w.keanggotaan, w.pengurus) && akanDatang(a.tanggal))
    .slice(0, 3);
  return (
    <Blok judul={judul} ikon={CalendarDays} idJudul="rs-ag" tautan={{ label: "Lihat agenda", href: `${w.base}/agenda` }}>
      {agenda.length ? (
        <ul className="space-y-3">
          {agenda.map((a) => {
            const tugas = a.tugasPanitia && (w.pengurus || a.petugas?.includes(w.persona.id));
            return (
              <li key={a.id} className="flex gap-3">
                <BlokTanggal iso={a.tanggal} />
                <div className="min-w-0 flex-1">
                  <p className="mt-body-s-strong line-clamp-2 text-text-primary">{a.judul}</p>
                  <p className="mt-caption text-text-muted">
                    {a.waktu} · {a.lokasi}
                  </p>
                  <div className="mt-1 flex flex-wrap gap-1.5">
                    <BadgeStatus grup="visibilitas-acara" status={a.jenis} />
                    {a.status === "draf" ? <BadgeStatus grup="artikel" status="draft" /> : null}
                  </div>
                  {tugas ? (
                    <p className="mt-caption mt-2 rounded-md border border-status-brand-border bg-status-brand-bg px-3 py-2 text-status-brand-text">
                      <strong>{w.pengurus ? "Tugas panitia" : "Tugas panitiamu"}:</strong> {a.tugasPanitia}
                    </p>
                  ) : null}
                </div>
              </li>
            );
          })}
        </ul>
      ) : (
        <EmptyState ringkas ikon={CalendarDays} judul="Tidak ada agenda mendatang" />
      )}
    </Blok>
  );
}

function BlokDokumen() {
  const w = useWorkspace();
  const dokumen = useDokumen(w.slug)
    .filter((d) => w.pengurus || d.akses !== "privat")
    .sort((a, b) => b.diperbarui.localeCompare(a.diperbarui))
    .slice(0, 3);
  return (
    <Blok judul="Dokumen terbaru" ikon={FileText} idJudul="rs-dk" tautan={{ label: "Buka dokumen", href: `${w.base}/documents` }}>
      {dokumen.length ? (
        <ul className="space-y-2">
          {dokumen.map((d) => (
            <li key={d.id} className="flex min-w-0 items-center gap-3">
              <FileText size={18} className="shrink-0 text-text-muted" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="mt-body-s-strong truncate text-text-primary" title={d.nama}>
                  {d.nama}
                </p>
                <p className="mt-caption text-text-muted">
                  {d.folder} · {tanggalPendek(d.diperbarui)}
                </p>
              </div>
              <BadgeStatus grup="dokumen" status={d.akses} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState ringkas ikon={FileText} judul="Belum ada dokumen" />
      )}
    </Blok>
  );
}

function RingkasanAnggota() {
  const w = useWorkspace();
  const [iuran] = useIuranSaya(w.persona.id, w.slug);
  const anggota = useAnggota(w.slug).filter((a) => a.status === "aktif");
  const [unggah, setUnggah] = useState<TagihanIuran | null>(null);
  const aktif = iuran.filter((t) => t.status !== "lunas");
  const sisa = aktif.reduce((s, t) => s + (t.nominal - t.dibayar), 0);
  const tagihanUtama = aktif.filter((t) => t.status === "belum" || t.status === "sebagian" || t.status === "ditolak").sort((a, b) => a.jatuhTempo.localeCompare(b.jatuhTempo))[0];
  const izin = DEFINISI_IZIN.filter((i) => w.boleh(i.id));
  const sedivisi = anggota.filter((a) => a.divisi === w.keanggotaan.divisi);

  return (
    <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
      <div className="min-w-0 space-y-5">
        <BlokPengumuman />
        <BlokAgenda />
        <BlokDokumen />
      </div>
      <div className="min-w-0 space-y-5">
        <Blok judul="Iuran saya" ikon={Receipt} idJudul="rs-iu" nada={sisa ? "accent" : undefined} tautan={{ label: "Rincian", href: `${w.base}/dues` }}>
          {iuran.length ? (
            <div className="space-y-3">
              <div>
                <p className="mt-caption text-text-secondary">Sisa tagihan</p>
                <p className="mt-angka-stat text-text-heading">{rupiah(sisa)}</p>
                {tagihanUtama ? (
                  <p className="mt-caption text-status-accent-text">
                    Iuran {namaBulanTagihan(tagihanUtama.bulan)} jatuh tempo {tanggalPendek(tagihanUtama.jatuhTempo)}
                    {selisihHari(tagihanUtama.jatuhTempo) >= 0 ? ` · ${selisihHari(tagihanUtama.jatuhTempo)} hari lagi` : ` · lewat ${-selisihHari(tagihanUtama.jatuhTempo)} hari`}
                  </p>
                ) : aktif.length ? (
                  <p className="mt-caption text-text-muted">Bukti bayarmu sedang diverifikasi Bendahara.</p>
                ) : (
                  <p className="mt-caption text-status-success-text">Semua iuran lunas. Terima kasih!</p>
                )}
              </div>
              {tagihanUtama ? (
                <Button penuh ikonKiri={Upload} onClick={() => setUnggah(tagihanUtama)}>
                  Unggah bukti bayar
                </Button>
              ) : null}
            </div>
          ) : (
            <p className="mt-body-s text-text-secondary">Belum ada tagihan iuran di {w.org.singkatan}.</p>
          )}
        </Blok>
        <Blok judul="Anggota" ikon={Users} idJudul="rs-ag2" tautan={{ label: "Direktori", href: `${w.base}/members` }}>
          <GrupAvatar nama={(sedivisi.length ? sedivisi : anggota).map((a) => a.nama)} total={sedivisi.length || anggota.length} ukuran="m" />
          <p className="mt-body-s text-text-secondary">
            {formatAngka(anggota.length)} anggota aktif
            {w.keanggotaan.divisi ? ` · ${sedivisi.length} di Divisi ${w.keanggotaan.divisi}` : ""}
          </p>
        </Blok>
        <Blok judul="Izin yang kamu punya" ikon={KeyRound} idJudul="rs-iz">
          <p className="mt-caption -mt-2 flex items-center gap-1.5 text-text-muted">
            Sebagai <ChipPeran nama={w.namaPeran} warna={w.keanggotaan.warnaPeran} />
          </p>
          <ul className="space-y-2">
            {izin.map((i) => (
              <li key={i.id} className="mt-body-s flex gap-2 text-text-primary">
                <Check size={16} className="mt-0.5 shrink-0 text-status-success-icon" aria-hidden />
                <span className="min-w-0">{i.judul}</span>
              </li>
            ))}
            <li className="mt-body-s flex gap-2 text-text-primary">
              <Check size={16} className="mt-0.5 shrink-0 text-status-success-icon" aria-hidden />
              Ikut acara internal & bayar iuran
            </li>
          </ul>
          <p className="mt-caption text-text-muted">Butuh izin lain? Hubungi Ketua — izin peran diatur di Pengaturan · Peran.</p>
        </Blok>
      </div>
      {unggah ? <ModalUnggahBukti buka={!!unggah} onTutup={() => setUnggah(null)} persona={w.persona.id} slug={w.slug} namaOrg={w.org.singkatan} tagihan={unggah} /> : null}
    </div>
  );
}

function RingkasanPengurus() {
  const w = useWorkspace();
  const toast = useToast();
  const anggota = useAnggota(w.slug);
  const pendaftar = usePendaftar(w.slug);
  const bukti = useBukti(w.slug);
  const { daftar: transaksi, saldo } = useTransaksi(w.slug);
  const [tulis, setTulis] = useState(false);
  const [proses, setProses] = useState<string | null>(null);

  const aktif = anggota.filter((a) => a.status === "aktif").length;
  const baru = pendaftar.filter((p) => p.status === "menunggu" || p.status === "wawancara");
  const buktiMenunggu = bukti.filter((b) => b.status === "menunggu").length;
  const bulanIni = transaksi.filter((t) => !t.dibatalkan && t.tanggal.startsWith("2026-10"));
  const masuk = bulanIni.filter((t) => t.jenis === "pemasukan").reduce((s, t) => s + t.nominal, 0);
  const keluar = bulanIni.filter((t) => t.jenis === "pengeluaran").reduce((s, t) => s + t.nominal, 0);
  const bolehPutus = w.boleh("pendaftar");

  const putuskan = async (p: Pendaftar, s: "diterima" | "ditolak") => {
    setProses(p.id + s);
    try {
      await putuskanPendaftar(w.slug, p, s);
      toast({
        judul: s === "diterima" ? `${p.nama} diterima` : `Pengajuan ${p.nama} ditolak`,
        isi: s === "diterima" ? `Kini anggota Divisi ${p.divisi}. Notifikasi terkirim ke akunnya.` : "Notifikasi terkirim ke pendaftar.",
        jenis: "sukses",
      });
    } finally {
      setProses(null);
    }
  };

  return (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <Stat angka={formatAngka(aktif)} label="Anggota aktif" sub={`${anggota.length - aktif} nonaktif/alumni`} />
        <Stat angka={String(baru.length)} label="Pendaftar perlu ditinjau" sub={`${pendaftar.filter((p) => p.status === "wawancara").length} dijadwalkan wawancara`} subNada={baru.length ? "maroon" : undefined} />
        <Stat angka={rupiah(saldo)} label="Saldo kas" sub={`Per ${tanggalPendek("2026-10-22")}`} />
        <Stat angka={String(buktiMenunggu)} label="Bukti iuran menunggu" sub="Verifikasi oleh Bendahara" subNada={buktiMenunggu ? "accent" : undefined} />
      </div>

      <div className="flex flex-col gap-2 sm:flex-row [&>*]:w-full sm:[&>*]:w-auto">
        {w.boleh("pengumuman") ? (
          <Button ikonKiri={Send} onClick={() => setTulis(true)}>
            Kirim pengumuman
          </Button>
        ) : null}
        {w.boleh("acara") ? (
          <Button varian="secondary" ikonKiri={CalendarDays} href={`${w.base}/agenda?buat=1`}>
            Buat agenda
          </Button>
        ) : null}
        {w.boleh("kas") ? (
          <Button varian="secondary" ikonKiri={Wallet} href={`${w.base}/finance`}>
            Catat transaksi
          </Button>
        ) : null}
      </div>

      <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0 space-y-5">
          <Blok judul="Pendaftar baru" ikon={UserPlus} idJudul="rs-pd" tautan={{ label: `Lihat semua (${baru.length})`, href: `${w.base}/members?tab=pendaftar` }}>
            {baru.length ? (
              <ul className="divide-y divide-border-default">
                {baru.slice(0, 4).map((p) => (
                  <li key={p.id} className="flex flex-col gap-3 py-3 first:pt-0 last:pb-0 sm:flex-row sm:items-center">
                    <div className="min-w-0 flex-1">
                      <p className="mt-body-s-strong flex flex-wrap items-center gap-2 text-text-primary">
                        <span className="truncate">{p.nama}</span>
                        {p.status === "wawancara" ? <BadgeStatus grup="rsvp" status="ragu" label="Wawancara" /> : null}
                      </p>
                      <p className="mt-caption text-text-muted">
                        {p.nim} · Angkatan {p.angkatan} · Divisi {p.divisi} · {tanggalPendek(p.diajukan)}
                      </p>
                    </div>
                    {bolehPutus ? (
                      <div className="flex gap-2 [&>*]:flex-1 sm:[&>*]:flex-none">
                        <Button ukuran="s" ikonKiri={Check} memuat={proses === p.id + "diterima"} onClick={() => putuskan(p, "diterima")} aria-label={`Terima ${p.nama}`}>
                          Terima
                        </Button>
                        <Button ukuran="s" varian="secondary" ikonKiri={X} memuat={proses === p.id + "ditolak"} onClick={() => putuskan(p, "ditolak")} aria-label={`Tolak ${p.nama}`}>
                          Tolak
                        </Button>
                      </div>
                    ) : null}
                  </li>
                ))}
              </ul>
            ) : (
              <EmptyState ringkas ikon={UserPlus} judul="Tidak ada pendaftar baru" isi="Pendaftar baru muncul di sini selama pendaftaran dibuka." />
            )}
          </Blok>
          <BlokAgenda judul="Acara & agenda mendatang" />
          <BlokPengumuman />
        </div>
        <div className="min-w-0 space-y-5">
          <Blok judul="Kas organisasi" ikon={Wallet} idJudul="rs-ks" tautan={{ label: "Keuangan", href: `${w.base}/finance` }}>
            <div>
              <p className="mt-caption text-text-secondary">Saldo per {tanggalPenuh("2026-10-22")}</p>
              <p className="mt-angka-stat text-text-heading">{rupiah(saldo)}</p>
              <p className="mt-caption mt-1 text-text-muted">
                Oktober: masuk {rupiah(masuk)} · keluar {rupiah(keluar)}
              </p>
            </div>
            <ul className="space-y-2">
              {transaksi
                .filter((t) => !t.dibatalkan)
                .slice(0, 3)
                .map((t) => (
                  <li key={t.id} className="flex items-baseline gap-3">
                    <span className="mt-body-s min-w-0 flex-1 truncate text-text-primary" title={t.keterangan}>
                      {t.keterangan}
                    </span>
                    <span className={t.jenis === "pemasukan" ? "mt-body-s-strong shrink-0 tabular-nums text-status-success-text" : "mt-body-s-strong shrink-0 tabular-nums text-text-primary"}>
                      {t.jenis === "pemasukan" ? "+" : "−"}
                      {rupiah(t.nominal)}
                    </span>
                  </li>
                ))}
            </ul>
            {buktiMenunggu && (w.boleh("verifikasi-iuran") || w.boleh("kas")) ? (
              <Button varian="secondary" penuh href={`${w.base}/finance?tab=verifikasi`}>
                Verifikasi {buktiMenunggu} bukti iuran
              </Button>
            ) : null}
          </Blok>
          <BlokDokumen />
        </div>
      </div>
      {w.boleh("pengumuman") ? <ModalTulisPengumuman buka={tulis} onTutup={() => setTulis(false)} /> : null}
    </div>
  );
}
