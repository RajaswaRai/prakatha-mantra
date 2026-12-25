"use client";

/** Layanan sisi mahasiswa: keanggotaan, pengajuan bergabung, RSVP acara, notifikasi, pengajuan organisasi. */
import { useMemo } from "react";
import { baca, tulis, useSimpanan } from "@/lib/store";
import { idAcak, jeda } from "@/lib/format";
import { HARI_INI_ISO } from "@/lib/hariIni";
import { PERSONA, type IdPersona, type Keanggotaan } from "@/data/persona";
import { NOTIF_DASAR, type Notifikasi } from "@/data/lainnya";
import { ACARA } from "@/data/acara";

/* ---------- Pengajuan bergabung (S07b/S07c) ---------- */

export interface Pengajuan {
  id: string;
  persona: IdPersona;
  orgSlug: string;
  divisi: string;
  alasan: string;
  portofolio?: string;
  diajukan: string;
  status: "menunggu" | "wawancara" | "diterima" | "ditolak" | "dibatalkan";
  diperbarui?: string;
}

const K_PENGAJUAN = "pengajuan-bergabung";

export function usePengajuan() {
  return useSimpanan<Pengajuan[]>(K_PENGAJUAN, []);
}

export function usePengajuanSaya(persona: IdPersona | undefined, orgSlug?: string) {
  const [semua] = usePengajuan();
  return useMemo(
    () =>
      semua.filter(
        (p) => p.persona === persona && (!orgSlug || p.orgSlug === orgSlug) && p.status !== "dibatalkan",
      ),
    [semua, persona, orgSlug],
  );
}

export async function ajukanBergabung(data: Omit<Pengajuan, "id" | "diajukan" | "status">) {
  await jeda();
  const semua = baca<Pengajuan[]>(K_PENGAJUAN, []).filter((p) => !(p.persona === data.persona && p.orgSlug === data.orgSlug));
  const baru: Pengajuan = { ...data, id: idAcak("pj"), diajukan: HARI_INI_ISO, status: "menunggu" };
  tulis(K_PENGAJUAN, [...semua, baru]);
  // Ketua HMTI (Nadia) menerima kabar pendaftar baru — konsistensi lintas persona (§8.4).
  if (data.orgSlug === "hmti" && data.persona !== "nadia")
    tambahNotifikasi("nadia", {
      judul: "Pendaftar baru: " + PERSONA[data.persona].nama,
      isi: `Memilih Divisi ${data.divisi}. Tinjau di tab Anggota · Pendaftar.`,
      ikon: "user-plus",
      href: "/dashboard/organization/hmti/menu/members?tab=pendaftar",
      waktu: "Baru saja",
    });
  return baru;
}

export async function batalkanPengajuan(id: string) {
  await jeda();
  tulis(
    K_PENGAJUAN,
    baca<Pengajuan[]>(K_PENGAJUAN, []).map((p) => (p.id === id ? { ...p, status: "dibatalkan" as const } : p)),
  );
}

/** Pengurus memutuskan pengajuan persona (Aulia). Diterima → jadi anggota + notifikasi di akunnya (§8.4). */
export async function putuskanPengajuan(id: string, status: "diterima" | "ditolak" | "wawancara") {
  await jeda();
  const semua = baca<Pengajuan[]>(K_PENGAJUAN, []);
  const p = semua.find((x) => x.id === id);
  tulis(
    K_PENGAJUAN,
    semua.map((x) => (x.id === id ? { ...x, status, diperbarui: HARI_INI_ISO } : x)),
  );
  if (p) {
    const isi =
      status === "diterima"
        ? { judul: "Selamat, kamu diterima di HMTI!", isi: `Kamu kini anggota Divisi ${p.divisi}. Buka dashboard HMTI untuk melihat agenda & iuran.`, ikon: "check" as const, href: `/dashboard/organization/${p.orgSlug}/menu` }
        : status === "wawancara"
          ? { judul: "Undangan wawancara HMTI", isi: "Pengurus mengundangmu wawancara singkat. Cek jadwal di halaman organisasi.", ikon: "calendar" as const, href: `/dashboard/organization/${p.orgSlug}` }
          : { judul: "Pengajuan HMTI belum diterima", isi: "Terima kasih sudah mendaftar. Kamu bisa mencoba lagi di periode berikutnya.", ikon: "user-plus" as const, href: `/dashboard/organization/${p.orgSlug}` };
    tambahNotifikasi(p.persona, { ...isi, waktu: "Baru saja" });
  }
}

/** Keanggotaan persona: data bawaan + pengajuan yang sudah diterima. */
export function useKeanggotaan(persona: IdPersona | undefined): Keanggotaan[] {
  const [semua] = usePengajuan();
  return useMemo(() => {
    if (!persona) return [];
    const dasar = PERSONA[persona].keanggotaan;
    const diterima = semua
      .filter((p) => p.persona === persona && p.status === "diterima" && !dasar.some((d) => d.orgSlug === p.orgSlug))
      .map<Keanggotaan>((p) => ({ orgSlug: p.orgSlug, jabatan: "Anggota baru", tingkat: "anggota", divisi: p.divisi, warnaPeran: 0 }));
    return [...dasar, ...diterima];
  }, [persona, semua]);
}

/* ---------- RSVP acara publik (S13b/S13c) ---------- */

export interface Rsvp {
  acaraId: string;
  pengingat: { email: boolean; wa: boolean };
  waktu: string;
}

const RSVP_DASAR: Record<IdPersona, Rsvp[]> = {
  raka: [{ acaraId: "designlab-2026", pengingat: { email: true, wa: true }, waktu: "2026-10-15" }],
  nadia: [],
  aulia: [],
};

export function useRsvp(persona: IdPersona | undefined) {
  const [daftar, atur] = useSimpanan<Rsvp[]>("rsvp:" + (persona ?? "tamu"), persona ? RSVP_DASAR[persona] : []);
  return { daftar, sudah: (id: string) => daftar.some((r) => r.acaraId === id), atur };
}

export async function daftarAcara(persona: IdPersona, acaraId: string, pengingat: Rsvp["pengingat"]) {
  await jeda();
  const k = "rsvp:" + persona;
  const lama = baca<Rsvp[]>(k, RSVP_DASAR[persona]).filter((r) => r.acaraId !== acaraId);
  tulis(k, [...lama, { acaraId, pengingat, waktu: HARI_INI_ISO }]);
  const a = ACARA.find((x) => x.id === acaraId);
  if (a) tambahNotifikasi(persona, { judul: "Pendaftaran acara berhasil", isi: `${a.judul} · pengingat H-1 akan dikirim.`, ikon: "calendar", href: `/dashboard/events/${a.id}`, waktu: "Baru saja" });
}

export async function batalkanAcara(persona: IdPersona, acaraId: string) {
  await jeda();
  const k = "rsvp:" + persona;
  tulis(
    k,
    baca<Rsvp[]>(k, RSVP_DASAR[persona]).filter((r) => r.acaraId !== acaraId),
  );
}

/* ---------- Notifikasi (S15) ---------- */

export function useNotifikasi(persona: IdPersona | undefined) {
  const [dibaca, aturDibaca] = useSimpanan<string[]>("notif-dibaca:" + (persona ?? "tamu"), []);
  const [tambahan] = useSimpanan<Notifikasi[]>("notif-tambahan:" + (persona ?? "tamu"), []);
  const daftar = useMemo(() => {
    if (!persona) return [];
    return [...tambahan, ...NOTIF_DASAR[persona]].map((n) => ({ ...n, dibaca: n.dibaca || dibaca.includes(n.id) }));
  }, [persona, tambahan, dibaca]);
  return {
    daftar,
    belum: daftar.filter((n) => !n.dibaca).length,
    tandai: (id: string) => aturDibaca((d) => (d.includes(id) ? d : [...d, id])),
    tandaiSemua: () => aturDibaca(daftar.map((n) => n.id)),
  };
}

export function tambahNotifikasi(persona: IdPersona, n: Omit<Notifikasi, "id" | "dibaca">) {
  const k = "notif-tambahan:" + persona;
  tulis(k, [{ ...n, id: idAcak("n"), dibaca: false }, ...baca<Notifikasi[]>(k, [])]);
}

/* ---------- Ajukan organisasi baru (S11/S11b) ---------- */

export interface PengajuanOrganisasi {
  id: string;
  persona: IdPersona;
  nama: string;
  singkatan: string;
  jenis: string;
  kategori: string;
  deskripsi: string;
  lingkup?: string;
  pembina?: string;
  pendiri: string[];
  berkas: string[];
  diajukan: string;
  status: "diajukan" | "revisi" | "disetujui" | "ditolak";
}

export function usePengajuanOrganisasi(persona: IdPersona | undefined) {
  const [semua] = useSimpanan<PengajuanOrganisasi[]>("pengajuan-organisasi", []);
  return useMemo(() => semua.filter((p) => p.persona === persona), [semua, persona]);
}

/** Kirim pengajuan baru, atau ganti pengajuan lama bila `gantiId` diisi (tombol "Ubah pengajuan" S11b). */
export async function ajukanOrganisasi(data: Omit<PengajuanOrganisasi, "id" | "diajukan" | "status">, gantiId?: string) {
  await jeda(500);
  const baru: PengajuanOrganisasi = { ...data, id: gantiId ?? idAcak("org"), diajukan: HARI_INI_ISO, status: "diajukan" };
  const lama = baca<PengajuanOrganisasi[]>("pengajuan-organisasi", []).filter((p) => p.id !== gantiId);
  tulis("pengajuan-organisasi", [...lama, baru]);
  return baru;
}

/* ---------- Minat (S03) & ikuti kabar (P03) ---------- */

export function useMinat(persona: IdPersona | undefined) {
  return useSimpanan<string[]>("minat:" + (persona ?? "tamu"), []);
}

export function useIkutiKabar() {
  return useSimpanan<string[]>("ikuti-kabar", []);
}
