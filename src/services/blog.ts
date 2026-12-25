"use client";

/** Layanan Blog saya (S14/S14b/S14c): tulisan per persona, draf otomatis, kirim tinjauan. */
import { baca, hapus, tulis, useSimpanan } from "@/lib/store";
import { idAcak, jeda } from "@/lib/format";
import { HARI_INI_ISO } from "@/lib/hariIni";
import type { IdPersona } from "@/data/persona";
import { BLOG_RAKA, type TulisanBlog } from "@/data/lainnya";

const bawaan = (p: IdPersona) => (p === "raka" ? BLOG_RAKA : []);
const kunci = (p: IdPersona) => "blog:" + p;

export function useTulisan(persona: IdPersona | undefined) {
  return useSimpanan<TulisanBlog[]>(kunci(persona ?? "raka") + (persona ? "" : ":-"), persona ? bawaan(persona) : []);
}

/** Simpan (buat/ubah) tulisan. Mengembalikan tulisan tersimpan. */
export async function simpanTulisan(persona: IdPersona, t: Omit<TulisanBlog, "id" | "diubah" | "meta"> & { id?: string }) {
  await jeda();
  const semua = baca<TulisanBlog[]>(kunci(persona), bawaan(persona));
  const id = t.id ?? idAcak("tl");
  const meta = t.status === "review" ? "dikirim baru saja" : t.status === "terbit" ? "terbit" : "diubah baru saja";
  const baru: TulisanBlog = { ...t, id, diubah: HARI_INI_ISO, meta };
  tulis(kunci(persona), semua.some((x) => x.id === id) ? semua.map((x) => (x.id === id ? baru : x)) : [baru, ...semua]);
  hapus(`draf-artikel:${persona}:${t.id ?? "baru"}`);
  return baru;
}

export async function hapusTulisan(persona: IdPersona, id: string) {
  await jeda();
  tulis(kunci(persona), baca<TulisanBlog[]>(kunci(persona), bawaan(persona)).filter((x) => x.id !== id));
}

/** Tarik kembali dari tinjauan → draf. */
export async function tarikTulisan(persona: IdPersona, id: string) {
  await jeda();
  tulis(
    kunci(persona),
    baca<TulisanBlog[]>(kunci(persona), bawaan(persona)).map((x) => (x.id === id ? { ...x, status: "draft" as const, meta: "ditarik dari tinjauan" } : x)),
  );
}

/** Draf otomatis editor (tanpa jeda, dipanggil saat mengetik). */
export function simpanDrafOtomatis(persona: IdPersona, id: string | undefined, isi: Partial<TulisanBlog>) {
  tulis(`draf-artikel:${persona}:${id ?? "baru"}`, isi);
}
export function bacaDrafOtomatis(persona: IdPersona, id: string | undefined) {
  return baca<Partial<TulisanBlog> | null>(`draf-artikel:${persona}:${id ?? "baru"}`, null);
}
