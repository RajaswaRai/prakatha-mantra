"use client";

/**
 * Login SIMULASI (PROMPT §1): "Masuk dengan Google" hanya memilih persona demo lalu menyimpannya di
 * localStorage. Tidak ada OAuth, token, atau kredensial apa pun.
 */
import { createContext, useCallback, useContext } from "react";
import { PERSONA, type IdPersona, type Persona } from "@/data/persona";
import { useSimpanan, useSudahDiKlien } from "./store";

interface NilaiPersona {
  /** false selama render server/hidrasi — jangan ambil keputusan guard sebelum true. */
  siap: boolean;
  persona: Persona | null;
  masuk: (id: IdPersona) => void;
  keluar: () => void;
}

const KonteksPersona = createContext<NilaiPersona | null>(null);

export function ProviderPersona({ children }: { children: React.ReactNode }) {
  const diKlien = useSudahDiKlien();
  const [id, aturId] = useSimpanan<IdPersona | null>("persona", null);
  const persona = id && PERSONA[id] ? PERSONA[id] : null;
  const masuk = useCallback((p: IdPersona) => aturId(p), [aturId]);
  const keluar = useCallback(() => aturId(null), [aturId]);
  return (
    <KonteksPersona.Provider value={{ siap: diKlien, persona: diKlien ? persona : null, masuk, keluar }}>
      {children}
    </KonteksPersona.Provider>
  );
}

export function usePersona() {
  const k = useContext(KonteksPersona);
  if (!k) throw new Error("usePersona harus di dalam ProviderPersona");
  return k;
}

/** Validasi tujuan `?next=` agar hanya rute internal (mencegah open redirect). */
export function tujuanAman(next: string | null | undefined, cadangan = "/dashboard") {
  if (!next || !next.startsWith("/") || next.startsWith("//")) return cadangan;
  return next;
}
