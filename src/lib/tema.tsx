"use client";

import { createContext, useCallback, useContext, useEffect, useSyncExternalStore } from "react";
import { useSimpanan } from "./store";

export type PreferensiTema = "terang" | "gelap" | "sistem";

const KUNCI = "tema";

/** Skrip anti-kedip: dijalankan di <head> sebelum CSS dimuat (lihat app/layout.tsx). */
export const SKRIP_TEMA = `(function(){try{var v=JSON.parse(localStorage.getItem('mantra:v1:tema')||'"sistem"');if(v!=='terang'&&v!=='gelap'&&v!=='sistem')v='sistem';var d=v==='gelap'||(v==='sistem'&&window.matchMedia('(prefers-color-scheme: dark)').matches);document.documentElement.setAttribute('data-theme',d?'dark':'light');}catch(e){try{var g=window.matchMedia('(prefers-color-scheme: dark)').matches;document.documentElement.setAttribute('data-theme',g?'dark':'light');}catch(_){document.documentElement.setAttribute('data-theme','light');}}})();`;

function normalisasi(v: unknown): PreferensiTema {
  return v === "terang" || v === "gelap" || v === "sistem" ? v : "sistem";
}

function langgananSistem(fn: () => void) {
  const mq = window.matchMedia("(prefers-color-scheme: dark)");
  mq.addEventListener("change", fn);
  return () => mq.removeEventListener("change", fn);
}

interface NilaiTema {
  preferensi: PreferensiTema;
  gelap: boolean;
  aturPreferensi: (p: PreferensiTema) => void;
  alihkan: () => void;
}

const KonteksTema = createContext<NilaiTema | null>(null);

export function ProviderTema({ children }: { children: React.ReactNode }) {
  const [mentah, atur] = useSimpanan<PreferensiTema>(KUNCI, "sistem");
  const preferensi = normalisasi(mentah);
  const sistemGelap = useSyncExternalStore(
    langgananSistem,
    () => window.matchMedia("(prefers-color-scheme: dark)").matches,
    () => false,
  );
  const gelap = preferensi === "gelap" || (preferensi === "sistem" && sistemGelap);

  useEffect(() => {
    const akar = document.documentElement;
    akar.setAttribute("data-theme", gelap ? "dark" : "light");
    // theme-color mengikuti token bg/page — dibaca dari CSS, bukan literal warna di kode.
    const warna = getComputedStyle(akar).getPropertyValue("--mt-bg-page").trim();
    let meta = document.querySelector<HTMLMetaElement>('meta[name="theme-color"]');
    if (!meta) {
      meta = document.createElement("meta");
      meta.name = "theme-color";
      document.head.appendChild(meta);
    }
    if (warna) meta.content = warna;
  }, [gelap]);

  const aturPreferensi = useCallback((p: PreferensiTema) => atur(normalisasi(p)), [atur]);
  const alihkan = useCallback(() => atur(gelap ? "terang" : "gelap"), [atur, gelap]);

  return (
    <KonteksTema.Provider value={{ preferensi, gelap, aturPreferensi, alihkan }}>{children}</KonteksTema.Provider>
  );
}

export function useTema() {
  const k = useContext(KonteksTema);
  if (!k) throw new Error("useTema harus di dalam ProviderTema");
  return k;
}
