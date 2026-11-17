import { hariIni } from "./hariIni";

const angka = new Intl.NumberFormat("id-ID");

/** Rp25.000 */
export function rupiah(n: number) {
  return (n < 0 ? "−Rp" : "Rp") + angka.format(Math.abs(n));
}

export function formatAngka(n: number) {
  return angka.format(n);
}

/** "2026-10-24" → Date lokal (tanpa geser zona waktu). */
export function keTanggal(iso: string): Date {
  const [y, m, d] = iso.slice(0, 10).split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function keIso(d: Date) {
  const p = (n: number) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}`;
}

const fmtPanjang = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "short",
  year: "numeric",
});
const fmtPenuh = new Intl.DateTimeFormat("id-ID", {
  weekday: "long",
  day: "numeric",
  month: "long",
  year: "numeric",
});
const fmtPendek = new Intl.DateTimeFormat("id-ID", { day: "numeric", month: "short", year: "numeric" });
const fmtBulan = new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" });
const fmtHari = new Intl.DateTimeFormat("id-ID", { weekday: "short" });
const fmtBulanPendek = new Intl.DateTimeFormat("id-ID", { month: "short" });

function rapikan(s: string) {
  // id-ID kadang memakai "Okt" tanpa titik, kadang dengan; samakan.
  return s.replace(/\./g, "");
}

/** Kamis, 22 Okt 2026 */
export function tanggalPanjang(x: string | Date) {
  return rapikan(fmtPanjang.format(typeof x === "string" ? keTanggal(x) : x));
}
/** Kamis, 22 Oktober 2026 */
export function tanggalPenuh(x: string | Date) {
  return fmtPenuh.format(typeof x === "string" ? keTanggal(x) : x);
}
/** 22 Okt 2026 */
export function tanggalPendek(x: string | Date) {
  return rapikan(fmtPendek.format(typeof x === "string" ? keTanggal(x) : x));
}
/** Oktober 2026 */
export function namaBulan(x: Date) {
  return fmtBulan.format(x);
}
/** Kam */
export function hariPendek(x: string | Date) {
  return rapikan(fmtHari.format(typeof x === "string" ? keTanggal(x) : x));
}
/** OKT */
export function bulanPendek(x: string | Date) {
  return rapikan(fmtBulanPendek.format(typeof x === "string" ? keTanggal(x) : x)).toUpperCase();
}

/** Selisih hari dari "hari ini" demo (positif = di masa depan). */
export function selisihHari(iso: string) {
  const a = keTanggal(iso).getTime();
  const h = hariIni();
  const b = new Date(h.getFullYear(), h.getMonth(), h.getDate()).getTime();
  return Math.round((a - b) / 86400000);
}

export function inisial(nama: string) {
  return nama
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((s) => s[0]!.toUpperCase())
    .join("");
}

export function slugify(s: string) {
  return s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^\w\s-]/g, "")
    .trim()
    .replace(/[\s_]+/g, "-")
    .replace(/-+/g, "-")
    .slice(0, 80);
}

/** Jeda buatan agar state memuat terlihat (300–600 ms). */
export function jeda(ms = 300 + Math.random() * 300) {
  return new Promise<void>((r) => setTimeout(r, ms));
}

export function idAcak(awalan = "id") {
  return awalan + "-" + Math.random().toString(36).slice(2, 9);
}
