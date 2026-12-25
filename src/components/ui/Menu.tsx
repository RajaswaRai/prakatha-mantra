"use client";

import { useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { MoreHorizontal, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export interface ItemMenu {
  label: string;
  ikon?: LucideIcon;
  onPilih?: () => void;
  href?: string;
  bahaya?: boolean;
}

/** Menu ⋯ / dropdown. Permukaan melayang memakai data-surface="raised" (§8.2). */
export function Menu({
  item,
  label = "Aksi lainnya",
  pemicu,
  rata = "kanan",
  className,
}: {
  item: ItemMenu[];
  label?: string;
  pemicu?: (p: { buka: boolean; props: React.ButtonHTMLAttributes<HTMLButtonElement> }) => React.ReactNode;
  rata?: "kiri" | "kanan";
  className?: string;
}) {
  const [buka, setBuka] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const idMenu = useId();
  useEffect(() => {
    if (!buka) return;
    const luar = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setBuka(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setBuka(false);
        ref.current?.querySelector<HTMLButtonElement>("[data-pemicu]")?.focus();
      }
    };
    document.addEventListener("mousedown", luar);
    document.addEventListener("keydown", esc);
    const t = setTimeout(() => ref.current?.querySelector<HTMLElement>('[role="menuitem"]')?.focus(), 0);
    return () => {
      document.removeEventListener("mousedown", luar);
      document.removeEventListener("keydown", esc);
      clearTimeout(t);
    };
  }, [buka]);

  const diKeyMenu = (e: React.KeyboardEvent) => {
    const daftar = Array.from(ref.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    const i = daftar.indexOf(document.activeElement as HTMLElement);
    if (e.key === "ArrowDown") {
      e.preventDefault();
      daftar[(i + 1) % daftar.length]?.focus();
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      daftar[(i - 1 + daftar.length) % daftar.length]?.focus();
    } else if (e.key === "Tab") setBuka(false);
  };

  const propsPemicu: React.ButtonHTMLAttributes<HTMLButtonElement> & { "data-pemicu": boolean } = {
    "aria-haspopup": "menu",
    "aria-expanded": buka,
    "aria-controls": buka ? idMenu : undefined,
    onClick: () => setBuka((b) => !b),
    "data-pemicu": true,
  };

  return (
    <div ref={ref} className={cn("relative inline-flex", className)}>
      {pemicu ? (
        pemicu({ buka, props: propsPemicu })
      ) : (
        <button
          type="button"
          {...propsPemicu}
          aria-label={label}
          title={label}
          className="inline-flex size-11 items-center justify-center rounded-md text-text-secondary hover:bg-action-ghost-hover hover:text-text-primary md:size-9"
        >
          <MoreHorizontal size={20} aria-hidden />
        </button>
      )}
      {buka ? (
        <div
          id={idMenu}
          role="menu"
          data-surface="raised"
          onKeyDown={diKeyMenu}
          className={cn(
            "anim-muncul absolute top-full z-40 mt-1 min-w-52 rounded-lg border border-border-default bg-bg-surface-raised p-1 shadow-md",
            rata === "kanan" ? "right-0" : "left-0",
          )}
        >
          {item.map((it) => {
            const Ikon = it.ikon;
            const kelas = cn(
              "mt-body-s-strong flex min-h-11 w-full items-center gap-2.5 rounded-md px-3 text-left md:min-h-9",
              it.bahaya ? "text-status-danger-text hover:bg-status-danger-bg" : "text-text-primary hover:bg-bg-hover",
              "focus-visible:bg-bg-hover",
            );
            const isi = (
              <>
                {Ikon ? <Ikon size={16} aria-hidden /> : null}
                {it.label}
              </>
            );
            return it.href ? (
              <Link key={it.label} role="menuitem" href={it.href} className={kelas} onClick={() => setBuka(false)}>
                {isi}
              </Link>
            ) : (
              <button
                key={it.label}
                role="menuitem"
                type="button"
                className={kelas}
                onClick={() => {
                  setBuka(false);
                  it.onPilih?.();
                }}
              >
                {isi}
              </button>
            );
          })}
        </div>
      ) : null}
    </div>
  );
}

/** Tooltip sederhana untuk ikon (hover & fokus). */
export function Tooltip({ teks, children, sisi = "kanan" }: { teks: string; children: React.ReactNode; sisi?: "kanan" | "atas" | "bawah" }) {
  return (
    <span className="group/tt relative inline-flex">
      {children}
      <span
        role="tooltip"
        className={cn(
          "mt-caption pointer-events-none absolute z-50 whitespace-nowrap rounded-md bg-misc-tooltip-bg px-2 py-1 text-misc-tooltip-text opacity-0 shadow-md transition-opacity duration-150 group-hover/tt:opacity-100 group-focus-within/tt:opacity-100",
          sisi === "kanan" && "left-full top-1/2 ml-2 -translate-y-1/2",
          sisi === "atas" && "bottom-full left-1/2 mb-2 -translate-x-1/2",
          sisi === "bawah" && "left-1/2 top-full mt-2 -translate-x-1/2",
        )}
      >
        {teks}
      </span>
    </span>
  );
}
