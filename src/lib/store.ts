"use client";

/**
 * Simpanan lokal Mantra. Semua kunci berawalan `mantra:v1:` dan dibungkus try/catch —
 * localStorage yang penuh, diblokir, atau rusak tidak boleh membuat aplikasi error.
 */
import { useCallback, useMemo, useSyncExternalStore } from "react";

export const AWALAN = "mantra:v1:";

type Pendengar = () => void;
const pendengar = new Map<string, Set<Pendengar>>();

function beri(kunci: string) {
  pendengar.get(kunci)?.forEach((fn) => fn());
}

function bacaMentah(kunci: string): string | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(AWALAN + kunci);
  } catch {
    return null;
  }
}

export function baca<T>(kunci: string, cadangan: T): T {
  const mentah = bacaMentah(kunci);
  if (mentah == null) return cadangan;
  try {
    return JSON.parse(mentah) as T;
  } catch {
    return cadangan;
  }
}

export function tulis<T>(kunci: string, nilai: T) {
  try {
    window.localStorage.setItem(AWALAN + kunci, JSON.stringify(nilai));
  } catch {
    /* penyimpanan penuh/diblokir: perubahan hanya bertahan di sesi ini */
  }
  beri(kunci);
}

export function hapus(kunci: string) {
  try {
    window.localStorage.removeItem(AWALAN + kunci);
  } catch {
    /* abaikan */
  }
  beri(kunci);
}

/** Hapus semua data demo (dipakai tombol "Atur ulang data demo"). */
export function hapusSemua() {
  try {
    const hapusan: string[] = [];
    for (let i = 0; i < window.localStorage.length; i++) {
      const k = window.localStorage.key(i);
      if (k && k.startsWith(AWALAN) && k !== AWALAN + "tema") hapusan.push(k);
    }
    hapusan.forEach((k) => window.localStorage.removeItem(k));
    hapusan.forEach((k) => beri(k.slice(AWALAN.length)));
  } catch {
    /* abaikan */
  }
}

export function langganan(kunci: string, fn: Pendengar) {
  let set = pendengar.get(kunci);
  if (!set) {
    set = new Set();
    pendengar.set(kunci, set);
  }
  set.add(fn);
  const diStorage = (e: StorageEvent) => {
    if (e.key === AWALAN + kunci || e.key === null) fn();
  };
  if (typeof window !== "undefined") window.addEventListener("storage", diStorage);
  return () => {
    set?.delete(fn);
    if (typeof window !== "undefined") window.removeEventListener("storage", diStorage);
  };
}

/** State React yang tersimpan di localStorage dan tersinkron antar komponen/tab. */
export function useSimpanan<T>(kunci: string, cadangan: T) {
  const mentah = useSyncExternalStore(
    useCallback((fn: Pendengar) => langganan(kunci, fn), [kunci]),
    () => bacaMentah(kunci),
    () => null,
  );
  const nilai = useMemo<T>(() => {
    if (mentah == null) return cadangan;
    try {
      return JSON.parse(mentah) as T;
    } catch {
      return cadangan;
    }
    // cadangan sengaja tidak masuk dependensi: dianggap konstan per kunci
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mentah]);
  const atur = useCallback(
    (baru: T | ((lama: T) => T)) => {
      const lama = baca<T>(kunci, cadangan);
      const hasil = typeof baru === "function" ? (baru as (l: T) => T)(lama) : baru;
      tulis(kunci, hasil);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [kunci],
  );
  return [nilai, atur] as const;
}

const tanpaLangganan = () => () => {};
/** true setelah hidrasi di klien. Dipakai agar guard/persona tidak salah baca saat render server. */
export function useSudahDiKlien() {
  return useSyncExternalStore(
    tanpaLangganan,
    () => true,
    () => false,
  );
}
