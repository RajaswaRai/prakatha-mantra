"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, X } from "lucide-react";
import { cn } from "@/lib/utils";

const kelasChip = (aktif: boolean) =>
  cn(
    "mt-body-s-strong inline-flex min-h-11 shrink-0 items-center gap-1.5 whitespace-nowrap rounded-full border px-3.5 transition-colors md:min-h-9",
    aktif
      ? "border-action-primary bg-action-primary-subtle text-action-primary-subtle-text"
      : "border-border-default bg-bg-surface text-text-primary hover:bg-bg-hover",
  );

/** Chip filter jenis toggle (aria-pressed). */
export function ChipFilter({
  aktif,
  onUbah,
  children,
  hitungan,
}: {
  aktif: boolean;
  onUbah: (v: boolean) => void;
  children: React.ReactNode;
  hitungan?: number;
}) {
  return (
    <button type="button" aria-pressed={aktif} onClick={() => onUbah(!aktif)} className={kelasChip(aktif)}>
      {aktif ? <Check size={14} aria-hidden /> : null}
      {children}
      {hitungan !== undefined ? <span className="mt-label-s opacity-80">· {hitungan}</span> : null}
    </button>
  );
}

/** Chip filter jenis dropdown: pilih banyak opsi. */
export function ChipPilihan({
  label,
  opsi,
  terpilih,
  onUbah,
  tunggal,
}: {
  label: string;
  opsi: { nilai: string; label: string }[];
  terpilih: string[];
  onUbah: (v: string[]) => void;
  tunggal?: boolean;
}) {
  const [buka, setBuka] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!buka) return;
    const luar = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setBuka(false);
    };
    const esc = (e: KeyboardEvent) => e.key === "Escape" && setBuka(false);
    document.addEventListener("mousedown", luar);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", luar);
      document.removeEventListener("keydown", esc);
    };
  }, [buka]);
  const aktif = terpilih.length > 0;
  const ringkas = aktif ? (terpilih.length === 1 ? opsi.find((o) => o.nilai === terpilih[0])?.label : `${terpilih.length} dipilih`) : null;
  return (
    <div ref={ref} className="relative shrink-0">
      <button type="button" aria-haspopup="listbox" aria-expanded={buka} onClick={() => setBuka((b) => !b)} className={kelasChip(aktif)}>
        {label}
        {ringkas ? <span className="max-w-32 truncate opacity-90">: {ringkas}</span> : null}
        <ChevronDown size={14} aria-hidden />
      </button>
      {buka ? (
        <div
          data-surface="raised"
          role="listbox"
          aria-label={label}
          aria-multiselectable={!tunggal}
          className="anim-muncul fixed inset-x-4 bottom-4 z-40 max-h-[60dvh] overflow-y-auto rounded-xl border border-border-default bg-bg-surface-raised p-1 shadow-lg md:absolute md:inset-auto md:left-0 md:top-full md:mt-1 md:w-64 md:max-h-80"
        >
          {opsi.map((o) => {
            const on = terpilih.includes(o.nilai);
            return (
              <button
                key={o.nilai}
                type="button"
                role="option"
                aria-selected={on}
                onClick={() => {
                  if (tunggal) {
                    onUbah(on ? [] : [o.nilai]);
                    setBuka(false);
                  } else onUbah(on ? terpilih.filter((x) => x !== o.nilai) : [...terpilih, o.nilai]);
                }}
                className="mt-body-s flex min-h-11 w-full items-center gap-2.5 rounded-md px-3 text-left text-text-primary hover:bg-bg-hover md:min-h-9"
              >
                <span
                  className={cn(
                    "inline-flex size-4 shrink-0 items-center justify-center rounded-xs border",
                    on ? "border-action-primary bg-action-primary text-text-on-brand" : "border-border-input",
                  )}
                  aria-hidden
                >
                  {on ? <Check size={12} /> : null}
                </span>
                {o.label}
              </button>
            );
          })}
          {aktif ? (
            <button
              type="button"
              onClick={() => onUbah([])}
              className="mt-body-s-strong flex min-h-11 w-full items-center gap-2 rounded-md px-3 text-text-link hover:bg-bg-hover md:min-h-9"
            >
              <X size={14} aria-hidden /> Hapus pilihan
            </button>
          ) : null}
        </div>
      ) : null}
    </div>
  );
}

/** Baris filter: bisa digeser horizontal di HP. */
export function FilterBar({ children, className }: { children: React.ReactNode; className?: string }) {
  return (
    <div className={cn("tanpa-scrollbar -mx-4 flex items-center gap-2 overflow-x-auto px-4 md:mx-0 md:flex-wrap md:overflow-visible md:px-0", className)}>
      {children}
    </div>
  );
}
