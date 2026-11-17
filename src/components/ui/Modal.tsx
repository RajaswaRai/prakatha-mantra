"use client";

import { useCallback, useEffect, useId, useRef } from "react";
import { useSudahDiKlien } from "@/lib/store";
import { createPortal } from "react-dom";
import { X } from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "./Button";

const FOKUSABEL =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"]), [contenteditable="true"]';

/** Kunci fokus, Esc menutup, fokus kembali ke pemicu, scroll body dikunci (§10). */
function useDialog(buka: boolean, tutup: () => void, ref: React.RefObject<HTMLDivElement | null>) {
  useEffect(() => {
    if (!buka) return;
    const pemicu = document.activeElement as HTMLElement | null;
    const el = ref.current;
    const overflowLama = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const fokusPertama = () => {
      const target = el?.querySelector<HTMLElement>("[data-autofokus]") ?? el?.querySelector<HTMLElement>(FOKUSABEL);
      (target ?? el)?.focus();
    };
    const t = window.setTimeout(fokusPertama, 10);
    const diKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        tutup();
        return;
      }
      if (e.key !== "Tab" || !el) return;
      const daftar = Array.from(el.querySelectorAll<HTMLElement>(FOKUSABEL)).filter((x) => x.offsetParent !== null);
      if (!daftar.length) return;
      const awal = daftar[0]!;
      const akhir = daftar[daftar.length - 1]!;
      if (e.shiftKey && document.activeElement === awal) {
        e.preventDefault();
        akhir.focus();
      } else if (!e.shiftKey && document.activeElement === akhir) {
        e.preventDefault();
        awal.focus();
      }
    };
    document.addEventListener("keydown", diKey);
    return () => {
      window.clearTimeout(t);
      document.removeEventListener("keydown", diKey);
      document.body.style.overflow = overflowLama;
      pemicu?.focus?.();
    };
  }, [buka, tutup, ref]);
}

function usePortal() {
  const klien = useSudahDiKlien();
  return klien ? document.body : null;
}

interface PropsModal {
  buka: boolean;
  onTutup: () => void;
  judul: string;
  deskripsi?: string;
  children: React.ReactNode;
  /** Tombol aksi; di HP menempel di bawah layar. */
  kaki?: React.ReactNode;
  lebar?: "m" | "l";
  /** HP: tampil sebagai BottomSheet layar penuh (bawaan) atau setengah. */
  hpPenuh?: boolean;
}

/** Modal desktop/tablet (560–640px) yang menjadi BottomSheet layar penuh di HP (§5). */
export function Modal({ buka, onTutup, judul, deskripsi, children, kaki, lebar = "m", hpPenuh = true }: PropsModal) {
  const ref = useRef<HTMLDivElement>(null);
  const idJudul = useId();
  const idDesk = useId();
  const tutup = useCallback(() => onTutup(), [onTutup]);
  useDialog(buka, tutup, ref);
  const portal = usePortal();
  if (!buka || !portal) return null;
  return createPortal(
    <div className="fixed inset-0 z-50 flex items-end justify-center md:items-center md:p-6">
      <div className="anim-pudar absolute inset-0 bg-bg-overlay" onClick={tutup} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idJudul}
        aria-describedby={deskripsi ? idDesk : undefined}
        tabIndex={-1}
        data-surface="raised"
        className={cn(
          "relative flex w-full flex-col bg-bg-surface-raised shadow-lg outline-none",
          "anim-bawah rounded-t-2xl md:anim-muncul md:rounded-2xl",
          hpPenuh ? "h-[100dvh] rounded-t-none md:h-auto md:max-h-[88dvh]" : "max-h-[92dvh] md:max-h-[88dvh]",
          lebar === "m" ? "md:max-w-[560px]" : "md:max-w-[640px]",
        )}
      >
        <div className="flex items-start gap-3 border-b border-border-subtle px-4 py-3 md:px-6 md:py-4">
          <div className="min-w-0 flex-1 pt-1.5">
            <h2 id={idJudul} className="mt-heading-h3 text-text-heading">
              {judul}
            </h2>
            {deskripsi ? (
              <p id={idDesk} className="mt-body-s mt-1 text-text-secondary">
                {deskripsi}
              </p>
            ) : null}
          </div>
          <IconButton ikon={X} label="Tutup" onClick={tutup} />
        </div>
        <div className="scroll-tipis min-h-0 flex-1 overflow-y-auto px-4 py-4 md:px-6 md:py-5">{children}</div>
        {kaki ? (
          <div className="pb-aman sticky bottom-0 border-t border-border-subtle bg-bg-surface-raised px-4 py-3 md:px-6 md:py-4">
            <div className="flex flex-col-reverse gap-2 md:flex-row md:justify-end">{kaki}</div>
          </div>
        ) : null}
      </div>
    </div>,
    portal,
  );
}

/** Drawer samping (menu tamu M02, sidebar overlay tablet) & BottomSheet. */
export function Drawer({
  buka,
  onTutup,
  judul,
  sisi = "kiri",
  children,
  kaki,
  labelTersembunyi,
}: {
  buka: boolean;
  onTutup: () => void;
  judul: string;
  sisi?: "kiri" | "kanan" | "bawah";
  children: React.ReactNode;
  kaki?: React.ReactNode;
  labelTersembunyi?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const idJudul = useId();
  const tutup = useCallback(() => onTutup(), [onTutup]);
  useDialog(buka, tutup, ref);
  const portal = usePortal();
  if (!buka || !portal) return null;
  return createPortal(
    <div className="fixed inset-0 z-50">
      <div className="anim-pudar absolute inset-0 bg-bg-overlay" onClick={tutup} aria-hidden />
      <div
        ref={ref}
        role="dialog"
        aria-modal="true"
        aria-labelledby={idJudul}
        tabIndex={-1}
        data-surface="raised"
        className={cn(
          "absolute flex flex-col bg-bg-surface-raised shadow-lg outline-none",
          sisi === "kiri" && "anim-kiri inset-y-0 left-0 w-[min(320px,88vw)]",
          sisi === "kanan" && "anim-kanan inset-y-0 right-0 w-[min(400px,92vw)]",
          sisi === "bawah" && "anim-bawah inset-x-0 bottom-0 max-h-[88dvh] rounded-t-2xl",
        )}
      >
        <div className="flex items-center gap-3 border-b border-border-subtle px-4 py-2">
          {sisi === "bawah" ? <span className="absolute left-1/2 top-1.5 h-1 w-10 -translate-x-1/2 rounded-full bg-border-strong" aria-hidden /> : null}
          <h2 id={idJudul} className={cn("mt-heading-h4 min-w-0 flex-1 truncate text-text-heading", labelTersembunyi && "sr-only")}>
            {judul}
          </h2>
          <IconButton ikon={X} label="Tutup" onClick={tutup} className={labelTersembunyi ? "ml-auto" : undefined} />
        </div>
        <div className="scroll-tipis min-h-0 flex-1 overflow-y-auto p-4">{children}</div>
        {kaki ? <div className="pb-aman border-t border-border-subtle p-4">{kaki}</div> : null}
      </div>
    </div>,
    portal,
  );
}

export function BottomSheet(props: Omit<Parameters<typeof Drawer>[0], "sisi">) {
  return <Drawer {...props} sisi="bawah" />;
}
