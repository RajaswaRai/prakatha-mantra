"use client";

import { useCallback, useEffect, useState } from "react";
import { baca, tulis } from "@/lib/store";
import { jeda } from "@/lib/format";

/**
 * Lapisan layanan tipis: semua data dari mock lokal (src/data) + perubahan di localStorage.
 * Fungsi mutasi mengembalikan Promise dengan jeda buatan 300–600 ms.
 */

export const KUNCI_GAGAL = "simulasi-gagal";

/** Simulasi error untuk menguji state "Coba lagi": aktifkan dari /dev/komponen atau ?gagal=1. */
function perluGagal() {
  try {
    if (new URLSearchParams(window.location.search).get("gagal") === "1") return true;
  } catch {
    /* abaikan */
  }
  return baca<boolean>(KUNCI_GAGAL, false);
}

/**
 * State muat untuk halaman berdata: "memuat" (jeda buatan) → "siap" atau "error".
 * Data sendiri dibaca sinkron dari store agar UI langsung ikut berubah setelah mutasi.
 */
export function useMuat(kunci: string = "") {
  const [status, setStatus] = useState<"memuat" | "siap" | "error">("memuat");
  const [putaran, setPutaran] = useState(0);
  useEffect(() => {
    let batal = false;
    jeda().then(() => {
      if (batal) return;
      setStatus(putaran === 0 && perluGagal() ? "error" : "siap");
    });
    return () => {
      batal = true;
    };
  }, [kunci, putaran]);
  const ulangi = useCallback(() => {
    setStatus("memuat");
    setPutaran((p) => p + 1);
  }, []);
  return { status, ulangi };
}

/** Bungkus mutasi: jeda buatan lalu tulis. */
export async function simpan<T>(kunci: string, ubah: (lama: T) => T, cadangan: T) {
  await jeda();
  const baru = ubah(baca<T>(kunci, cadangan));
  tulis(kunci, baru);
  return baru;
}
