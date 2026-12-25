"use client";

import { createContext, useCallback, useContext, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/utils";

type JenisToast = "sukses" | "info" | "galat";
interface Toast {
  id: number;
  judul: string;
  isi?: string;
  jenis: JenisToast;
  aksi?: { label: string; onKlik: () => void };
}

const KonteksToast = createContext<((t: Omit<Toast, "id" | "jenis"> & { jenis?: JenisToast }) => void) | null>(null);

/** Toast untuk setiap aksi kirim/simpan (§4). role="status" agar dibacakan pembaca layar. */
export function ProviderToast({ children }: { children: React.ReactNode }) {
  const [daftar, setDaftar] = useState<Toast[]>([]);
  const n = useRef(0);
  const tutup = useCallback((id: number) => setDaftar((d) => d.filter((t) => t.id !== id)), []);
  const tampilkan = useCallback(
    (t: Omit<Toast, "id" | "jenis"> & { jenis?: JenisToast }) => {
      const id = ++n.current;
      setDaftar((d) => [...d.slice(-2), { ...t, jenis: t.jenis ?? "sukses", id }]);
      window.setTimeout(() => tutup(id), 4500);
    },
    [tutup],
  );
  return (
    <KonteksToast.Provider value={tampilkan}>
      {children}
      <div
        role="status"
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-20 z-[60] flex flex-col items-center gap-2 px-4 md:bottom-6 md:right-6 md:left-auto md:items-end"
      >
        {daftar.map((t) => {
          const Ikon = t.jenis === "galat" ? AlertCircle : t.jenis === "info" ? Info : CheckCircle2;
          return (
            <div
              key={t.id}
              className="anim-muncul pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-lg bg-misc-toast-bg p-3 pr-2 text-misc-toast-text shadow-lg"
            >
              <Ikon size={20} className="mt-0.5 shrink-0" aria-hidden />
              <div className="min-w-0 flex-1">
                <p className="mt-body-s-strong">{t.judul}</p>
                {t.isi ? <p className="mt-body-s opacity-90">{t.isi}</p> : null}
              </div>
              {t.aksi ? (
                <button
                  type="button"
                  onClick={() => {
                    t.aksi?.onKlik();
                    tutup(t.id);
                  }}
                  className="mt-button-s min-h-11 shrink-0 rounded-md px-2 underline underline-offset-2 md:min-h-8"
                >
                  {t.aksi.label}
                </button>
              ) : null}
              <button
                type="button"
                onClick={() => tutup(t.id)}
                aria-label="Tutup notifikasi"
                className={cn("inline-flex size-11 shrink-0 items-center justify-center rounded-md opacity-80 hover:opacity-100 md:size-8")}
              >
                <X size={16} aria-hidden />
              </button>
            </div>
          );
        })}
      </div>
    </KonteksToast.Provider>
  );
}

export function useToast() {
  const k = useContext(KonteksToast);
  if (!k) throw new Error("useToast harus di dalam ProviderToast");
  return k;
}
