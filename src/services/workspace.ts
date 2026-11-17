"use client";

/** Layanan workspace organisasi (HMTI): izin, anggota, pendaftar, pengumuman, agenda, iuran, keuangan, dokumen, pengaturan. */
import { useMemo } from "react";
import { baca, tulis, useSimpanan } from "@/lib/store";
import { idAcak, jeda } from "@/lib/format";
import { HARI_INI_ISO } from "@/lib/hariIni";
import type { IdPersona, Keanggotaan } from "@/data/persona";
import { PERSONA } from "@/data/persona";
import { cariOrganisasi, type Divisi } from "@/data/organisasi";
import {
  AGENDA_HMTI,
  ANGGOTA_HMTI,
  BUKTI_DASAR,
  DOKUMEN_HMTI,
  FORM_BAWAAN,
  IURAN_BAWAAN,
  IURAN_RAKA,
  PENDAFTAR_DASAR,
  PENGUMUMAN_HMTI,
  PERAN_BAWAAN,
  PROFIL_BAWAAN,
  SALDO_AWAL_OKT,
  TRANSAKSI_HMTI,
  type AgendaInternal,
  type Anggota,
  type BuktiBayar,
  type Dokumen,
  type FormPendaftaran,
  type PengaturanIuran,
  type Pendaftar,
  type Pengumuman,
  type Peran,
  type ProfilPublik,
  type TagihanIuran,
  type Transaksi,
} from "@/data/workspace";
import { putuskanPengajuan, tambahNotifikasi, usePengajuan } from "./mahasiswa";

/* ---------- Peran & izin (S10 + matriks §4) ---------- */

export interface RiwayatPeran {
  waktu: string;
  oleh: string;
  ringkas: string;
}

export function usePeran(slug: string) {
  const [peran, atur] = useSimpanan<Peran[]>("peran:" + slug, PERAN_BAWAAN);
  const [riwayat] = useSimpanan<RiwayatPeran[]>("riwayat-peran:" + slug, [
    { waktu: "12 Sep 2026", oleh: "Nadia Azzahra", ringkas: "Peran bawaan HMTI dibuat saat organisasi disetujui" },
  ]);
  return { peran, atur, riwayat };
}

export async function simpanPeran(slug: string, peran: Peran[], oleh: string, ringkas: string) {
  await jeda();
  tulis("peran:" + slug, peran);
  const r = baca<RiwayatPeran[]>("riwayat-peran:" + slug, []);
  tulis("riwayat-peran:" + slug, [{ waktu: "Baru saja", oleh, ringkas }, ...r].slice(0, 20));
}

function idPeranDari(k: Keanggotaan) {
  if (k.inti) return k.inti === "wakil" ? "wakil" : k.inti;
  if (k.tingkat === "kepala-divisi") return "kepala-divisi";
  if (k.tingkat === "staf") return "staf";
  return "anggota";
}

/** Konteks peran seseorang di satu organisasi: mode workspace & daftar izin. */
export function useAksesOrg(persona: IdPersona | undefined, keanggotaan: Keanggotaan[], slug: string) {
  const { peran } = usePeran(slug);
  return useMemo(() => {
    const k = keanggotaan.find((x) => x.orgSlug === slug);
    if (!persona || !k) return { anggota: false as const, pengurus: false, izin: new Set<string>(), k: undefined, namaPeran: "" };
    const idPeran = idPeranDari(k);
    const p = peran.find((x) => x.id === idPeran);
    const izin = new Set<string>(p?.izin ?? ["lihat"]);
    return { anggota: true as const, pengurus: k.tingkat === "pengurus-inti", izin, k, namaPeran: p?.nama ?? k.jabatan };
  }, [persona, keanggotaan, slug, peran]);
}

/* ---------- Divisi (S10b) ---------- */

export function useDivisi(slug: string) {
  return useSimpanan<Divisi[]>("divisi:" + slug, cariOrganisasi(slug)?.divisi ?? []);
}

/* ---------- Pendaftar & anggota (S09d) ---------- */

function pengajuanKePendaftar(p: { id: string; persona: IdPersona; divisi: string; alasan: string; diajukan: string; status: string }): Pendaftar {
  const ps = PERSONA[p.persona];
  return {
    id: p.id,
    nama: ps.nama,
    nim: ps.nim,
    prodi: ps.prodi,
    angkatan: ps.angkatan,
    divisi: p.divisi,
    alasan: p.alasan,
    diajukan: p.diajukan,
    status: p.status as Pendaftar["status"],
    persona: "aulia",
  };
}

/** Satu sumber: Aulia muncul sebagai pendaftar hanya bila sudah mengajukan (§8.4). */
export function usePendaftar(slug: string) {
  const [override] = useSimpanan<Record<string, Pendaftar["status"]>>("status-pendaftar:" + slug, {});
  const [pengajuan] = usePengajuan();
  return useMemo(() => {
    const dasar = slug === "hmti" ? PENDAFTAR_DASAR.map((p) => ({ ...p, status: override[p.id] ?? p.status })) : [];
    const dariPersona = pengajuan.filter((p) => p.orgSlug === slug && p.status !== "dibatalkan").map(pengajuanKePendaftar);
    return [...dariPersona, ...dasar].sort((a, b) => b.diajukan.localeCompare(a.diajukan));
  }, [override, pengajuan, slug]);
}

export async function putuskanPendaftar(slug: string, p: Pendaftar, status: "diterima" | "ditolak" | "wawancara") {
  if (p.persona) {
    await putuskanPengajuan(p.id, status);
    return;
  }
  await jeda();
  const k = "status-pendaftar:" + slug;
  tulis(k, { ...baca<Record<string, string>>(k, {}), [p.id]: status });
}

export function useAnggota(slug: string) {
  const pendaftar = usePendaftar(slug);
  const [peranOverride] = useSimpanan<Record<string, string>>("peran-anggota:" + slug, {});
  return useMemo(() => {
    const dasar = slug === "hmti" ? ANGGOTA_HMTI : [];
    const baru: Anggota[] = pendaftar
      .filter((p) => p.status === "diterima")
      .map((p) => ({
        id: "a-" + p.id,
        nama: p.nama,
        nim: p.nim,
        angkatan: p.angkatan,
        prodi: p.prodi,
        divisi: p.divisi,
        peran: "Anggota",
        status: "aktif",
        iuran: "belum",
      }));
    return [...baru, ...dasar].map((a) => ({ ...a, peran: peranOverride[a.id] ?? a.peran }));
  }, [pendaftar, peranOverride, slug]);
}

export async function aturPeranAnggota(slug: string, idAnggota: string, peran: string) {
  await jeda();
  const k = "peran-anggota:" + slug;
  tulis(k, { ...baca<Record<string, string>>(k, {}), [idAnggota]: peran });
}

/* ---------- Pengumuman (S08b/S09b) ---------- */

export function usePengumuman(slug: string, persona?: IdPersona) {
  const [tambahan] = useSimpanan<Pengumuman[]>("pengumuman:" + slug, []);
  const [dihapus] = useSimpanan<string[]>("pengumuman-dihapus:" + slug, []);
  const [dibaca, aturDibaca] = useSimpanan<string[]>(`pengumuman-dibaca:${slug}:${persona ?? "-"}`, ["pg-3", "pg-4"]);
  const daftar = useMemo(
    () => [...tambahan, ...(slug === "hmti" ? PENGUMUMAN_HMTI : [])].filter((p) => !dihapus.includes(p.id)),
    [tambahan, dihapus, slug],
  );
  return {
    daftar,
    dibaca: (id: string) => dibaca.includes(id),
    belum: daftar.filter((p) => !dibaca.includes(p.id)).length,
    tandaiSemua: () => aturDibaca(daftar.map((p) => p.id)),
    tandai: (id: string) => aturDibaca((d) => (d.includes(id) ? d : [...d, id])),
  };
}

export async function kirimPengumuman(slug: string, p: Omit<Pengumuman, "id" | "waktu" | "tanggal" | "dibaca">) {
  await jeda();
  const k = "pengumuman:" + slug;
  const baru: Pengumuman = {
    ...p,
    id: idAcak("pg"),
    waktu: p.jadwal ? "Terjadwal" : "Baru saja",
    tanggal: p.jadwal ? p.jadwal.slice(0, 10) : HARI_INI_ISO,
    dibaca: 0,
  };
  tulis(k, [baru, ...baca<Pengumuman[]>(k, [])]);
  if (p.jadwal) return baru; // terjadwal: belum dikirim ke anggota
  // notifikasi ke anggota persona lain di organisasi ini (hanya yang termasuk penerima)
  (["raka", "nadia", "aulia"] as IdPersona[]).forEach((id) => {
    const k2 = PERSONA[id].keanggotaan.find((x) => x.orgSlug === slug);
    if (p.untuk !== "Semua anggota" && k2?.divisi !== p.untuk && k2?.tingkat !== "pengurus-inti") return;
    if (PERSONA[id].nama === p.penulis) return;
    if (PERSONA[id].keanggotaan.some((x) => x.orgSlug === slug))
      tambahNotifikasi(id, { judul: "Pengumuman baru dari HMTI", isi: `${p.penulis}: ${p.judul}`, ikon: "megaphone", href: `/dashboard/organization/${slug}/menu/announcements`, waktu: "Baru saja" });
  });
  return baru;
}

export async function hapusPengumuman(slug: string, id: string) {
  await jeda();
  const k = "pengumuman-dihapus:" + slug;
  tulis(k, [...baca<string[]>(k, []), id]);
}

/* ---------- Agenda & acara (S08c/S09c) ---------- */

export function useAgenda(slug: string) {
  const [tambahan] = useSimpanan<AgendaInternal[]>("agenda:" + slug, []);
  const [statusOverride] = useSimpanan<Record<string, AgendaInternal["status"]>>("agenda-status:" + slug, {});
  return useMemo(
    () =>
      [...(slug === "hmti" ? AGENDA_HMTI : []), ...tambahan]
        .map((a) => ({ ...a, status: statusOverride[a.id] ?? a.status }))
        .sort((a, b) => a.tanggal.localeCompare(b.tanggal)),
    [tambahan, statusOverride, slug],
  );
}

export async function buatAgenda(slug: string, a: Omit<AgendaInternal, "id">) {
  await jeda();
  const k = "agenda:" + slug;
  tulis(k, [...baca<AgendaInternal[]>(k, []), { ...a, id: idAcak("ag") }]);
}

export async function terbitkanAgenda(slug: string, id: string) {
  await jeda();
  const k = "agenda-status:" + slug;
  tulis(k, { ...baca<Record<string, string>>(k, {}), [id]: "terbit" });
}

export function useKehadiran(persona: IdPersona | undefined) {
  return useSimpanan<Record<string, "hadir" | "tidak-hadir">>("hadir:" + (persona ?? "-"), {});
}

/* ---------- Iuran (S05, S08e) & verifikasi (S09e) ---------- */

export function useIuranSaya(persona: IdPersona | undefined, slug: string) {
  const punya = persona === "raka" && slug === "hmti";
  return useSimpanan<TagihanIuran[]>(`iuran:${slug}:${persona ?? "-"}`, punya ? IURAN_RAKA : []);
}

export interface KirimBukti {
  tagihanId: string;
  nominal: number;
  tanggalTransfer: string;
  berkas: string;
  catatan?: string;
}

export async function kirimBuktiIuran(persona: IdPersona, slug: string, data: KirimBukti) {
  await jeda(500);
  const kIuran = `iuran:${slug}:${persona}`;
  const tagihan = baca<TagihanIuran[]>(kIuran, persona === "raka" ? IURAN_RAKA : []);
  tulis(
    kIuran,
    tagihan.map((t) => (t.id === data.tagihanId ? { ...t, status: "menunggu-verifikasi" as const } : t)),
  );
  const t = tagihan.find((x) => x.id === data.tagihanId);
  const kBukti = "bukti:" + slug;
  const bukti: BuktiBayar = {
    id: idAcak("b"),
    anggota: PERSONA[persona].nama,
    info: PERSONA[persona].keanggotaan.find((k) => k.orgSlug === slug)?.jabatan ?? "Anggota",
    tagihan: t ? "Iuran " + namaBulanTagihan(t.bulan) : "Iuran",
    nominal: data.nominal,
    dikirim: HARI_INI_ISO,
    status: "menunggu",
    persona: "raka",
  };
  tulis(kBukti, [bukti, ...baca<BuktiBayar[]>(kBukti, [])]);
  (tulis as (k: string, v: unknown) => void)(`bukti-ref:${bukti.id}`, { persona, tagihanId: data.tagihanId, nominal: data.nominal });
  return bukti;
}

export function namaBulanTagihan(b: string) {
  const [y, m] = b.split("-").map(Number);
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(new Date(y!, m! - 1, 1));
}

export function useBukti(slug: string) {
  const [tambahan] = useSimpanan<BuktiBayar[]>("bukti:" + slug, []);
  const [status] = useSimpanan<Record<string, BuktiBayar["status"]>>("bukti-status:" + slug, {});
  return useMemo(
    () => [...tambahan, ...(slug === "hmti" ? BUKTI_DASAR : [])].map((b) => ({ ...b, status: status[b.id] ?? b.status })),
    [tambahan, status, slug],
  );
}

export async function verifikasiBukti(slug: string, b: BuktiBayar, keputusan: "disetujui" | "ditolak") {
  await jeda();
  const k = "bukti-status:" + slug;
  tulis(k, { ...baca<Record<string, string>>(k, {}), [b.id]: keputusan });
  const ref = baca<{ persona: IdPersona; tagihanId: string; nominal: number } | null>(`bukti-ref:${b.id}`, null);
  if (ref) {
    const kIuran = `iuran:${slug}:${ref.persona}`;
    const tagihan = baca<TagihanIuran[]>(kIuran, ref.persona === "raka" ? IURAN_RAKA : []);
    tulis(
      kIuran,
      tagihan.map((t) => {
        if (t.id !== ref.tagihanId) return t;
        if (keputusan === "ditolak") return { ...t, status: "ditolak" as const };
        const dibayar = Math.min(t.nominal, t.dibayar + ref.nominal);
        return { ...t, dibayar, status: dibayar >= t.nominal ? ("lunas" as const) : ("sebagian" as const) };
      }),
    );
    tambahNotifikasi(ref.persona, {
      judul: keputusan === "disetujui" ? "Bukti iuran disetujui" : "Bukti iuran ditolak",
      isi: keputusan === "disetujui" ? `${b.tagihan} tercatat oleh Bendahara.` : "Bukti tidak terbaca. Unggah ulang dari tab Iuran saya.",
      ikon: "receipt",
      href: `/dashboard/organization/${slug}/menu/dues`,
      waktu: "Baru saja",
    });
  }
  if (keputusan === "disetujui") {
    await catatTransaksi(slug, { tanggal: HARI_INI_ISO, keterangan: `${b.tagihan} · ${b.anggota}`, kategori: "Iuran", jenis: "pemasukan", nominal: b.nominal, dicatat: "Rina Oktaviani" }, false);
  }
}

/* ---------- Keuangan (S09e) ---------- */

export function useTransaksi(slug: string) {
  const [tambahan] = useSimpanan<Transaksi[]>("transaksi:" + slug, []);
  const [batal] = useSimpanan<string[]>("transaksi-batal:" + slug, []);
  return useMemo(() => {
    const daftar = [...tambahan, ...(slug === "hmti" ? TRANSAKSI_HMTI : [])].map((t) => ({ ...t, dibatalkan: batal.includes(t.id) }));
    const saldo = daftar.reduce((s, t) => (t.dibatalkan ? s : s + (t.jenis === "pemasukan" ? t.nominal : -t.nominal)), slug === "hmti" ? SALDO_AWAL_OKT : 0);
    return { daftar, saldo };
  }, [tambahan, batal, slug]);
}

export async function catatTransaksi(slug: string, t: Omit<Transaksi, "id">, pakaiJeda = true) {
  if (pakaiJeda) await jeda();
  const k = "transaksi:" + slug;
  tulis(k, [{ ...t, id: idAcak("t") }, ...baca<Transaksi[]>(k, [])]);
}

export async function batalkanTransaksi(slug: string, id: string) {
  await jeda();
  const k = "transaksi-batal:" + slug;
  tulis(k, [...baca<string[]>(k, []), id]);
}

/* ---------- Dokumen (S08f/S09f) ---------- */

export function useDokumen(slug: string) {
  const [tambahan] = useSimpanan<Dokumen[]>("dokumen:" + slug, []);
  return useMemo(() => [...tambahan, ...(slug === "hmti" ? DOKUMEN_HMTI : [])], [tambahan, slug]);
}

/** Nomor surat otomatis: urut/HMTI/bulan-romawi/tahun. */
export function nomorSuratBerikutnya(daftar: Dokumen[]) {
  const n = daftar.filter((d) => d.nomorSurat).length + 11;
  return `${String(n).padStart(3, "0")}/HMTI/X/2026`;
}

export async function unggahDokumen(slug: string, d: Omit<Dokumen, "id" | "diperbarui">) {
  await jeda();
  const k = "dokumen:" + slug;
  tulis(k, [{ ...d, id: idAcak("d"), diperbarui: HARI_INI_ISO }, ...baca<Dokumen[]>(k, [])]);
}

/* ---------- Pengaturan: form pendaftaran (S10d), iuran (S10e), profil publik (S10c) ---------- */

export function useFormPendaftaran(slug: string) {
  return useSimpanan<FormPendaftaran>("form:" + slug, FORM_BAWAAN);
}
export function usePengaturanIuran(slug: string) {
  return useSimpanan<PengaturanIuran>("pengaturan-iuran:" + slug, IURAN_BAWAAN);
}
export function useProfilPublik(slug: string) {
  return useSimpanan<ProfilPublik>("profil:" + slug, PROFIL_BAWAAN);
}

export async function simpanPengaturan<T>(kunci: string, nilai: T) {
  await jeda();
  tulis(kunci, nilai);
}
