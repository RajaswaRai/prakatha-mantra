"use client";

import Link from "next/link";
import { useEffect, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------- Tab (tautan rute atau tombol), bisa digeser + scroll-snap (§5) ---------- */

export interface ItemTab {
  id: string;
  label: string;
  href?: string;
  hitungan?: number | string;
}

export function Tab({
  item,
  aktif,
  onPilih,
  label,
  className,
}: {
  item: ItemTab[];
  aktif: string;
  onPilih?: (id: string) => void;
  label: string;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = ref.current?.querySelector<HTMLElement>('[data-aktif="true"]');
    el?.scrollIntoView({ block: "nearest", inline: "nearest", behavior: "smooth" });
  }, [aktif]);
  const adaTautan = item.some((i) => i.href);
  return (
    <div className={cn("relative border-b border-border-default", className)}>
      <div
        ref={ref}
        role={adaTautan ? undefined : "tablist"}
        aria-label={label}
        className="tanpa-scrollbar -mb-px flex snap-x snap-mandatory gap-1 overflow-x-auto md:gap-2"
      >
        {item.map((it) => {
          const on = it.id === aktif;
          const kelas = cn(
            "mt-body-s-strong relative inline-flex min-h-11 shrink-0 snap-start items-center gap-1.5 whitespace-nowrap px-3 transition-colors",
            "after:absolute after:inset-x-2 after:bottom-0 after:h-[3px] after:rounded-full",
            on ? "text-text-heading after:bg-action-accent" : "text-text-secondary hover:text-text-primary after:bg-transparent",
          );
          const isi = (
            <>
              {it.label}
              {it.hitungan !== undefined ? (
                <span
                  className={cn(
                    "mt-label-s rounded-full px-1.5 py-0.5",
                    on ? "bg-action-accent-subtle text-action-accent-subtle-text" : "bg-bg-surface-sunken text-text-secondary",
                  )}
                >
                  {it.hitungan}
                </span>
              ) : null}
            </>
          );
          return it.href ? (
            <Link key={it.id} href={it.href} data-aktif={on} aria-current={on ? "page" : undefined} className={kelas}>
              {isi}
            </Link>
          ) : (
            <button
              key={it.id}
              type="button"
              role="tab"
              data-aktif={on}
              aria-selected={on}
              onClick={() => onPilih?.(it.id)}
              className={kelas}
            >
              {isi}
            </button>
          );
        })}
      </div>
    </div>
  );
}

/** Segmented control (mis. Desktop/HP, Bulan/Agenda). */
export function Segmented<T extends string>({
  opsi,
  nilai,
  onUbah,
  label,
  className,
}: {
  opsi: { nilai: T; label: string; ikon?: React.ComponentType<{ size?: number }> }[];
  nilai: T;
  onUbah: (v: T) => void;
  label: string;
  className?: string;
}) {
  return (
    <div role="radiogroup" aria-label={label} className={cn("inline-flex rounded-lg bg-bg-surface-sunken p-1", className)}>
      {opsi.map((o) => {
        const on = o.nilai === nilai;
        const Ikon = o.ikon;
        return (
          <button
            key={o.nilai}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onUbah(o.nilai)}
            className={cn(
              "mt-body-s-strong inline-flex min-h-11 items-center gap-1.5 rounded-md px-3 transition-colors md:min-h-8",
              on ? "bg-bg-surface text-text-primary shadow-xs" : "text-text-muted hover:text-text-primary",
            )}
          >
            {Ikon ? <Ikon size={16} /> : null}
            {o.label}
          </button>
        );
      })}
    </div>
  );
}

export function Breadcrumb({ item }: { item: { label: string; href?: string }[] }) {
  return (
    <nav aria-label="Breadcrumb" className="min-w-0">
      <ol className="mt-body-s flex min-w-0 flex-wrap items-center gap-1 text-text-secondary">
        {item.map((it, i) => {
          const akhir = i === item.length - 1;
          return (
            <li key={it.label + i} className="flex min-w-0 items-center gap-1">
              {it.href && !akhir ? (
                <Link href={it.href} className="inline-flex min-h-11 min-w-11 items-center truncate rounded-xs hover:text-text-link-hover hover:underline md:min-h-0 md:min-w-0">
                  {it.label}
                </Link>
              ) : (
                <span aria-current={akhir ? "page" : undefined} className={cn("truncate", akhir && "text-text-primary font-semibold")}>
                  {it.label}
                </span>
              )}
              {!akhir ? <ChevronRight size={14} className="shrink-0 text-text-muted" aria-hidden /> : null}
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

export function Pagination({
  halaman,
  total,
  onUbah,
  className,
}: {
  halaman: number;
  total: number;
  onUbah: (h: number) => void;
  className?: string;
}) {
  if (total <= 1) return null;
  const nomor: (number | "…")[] = [];
  for (let i = 1; i <= total; i++) {
    if (i === 1 || i === total || Math.abs(i - halaman) <= 1) nomor.push(i);
    else if (nomor[nomor.length - 1] !== "…") nomor.push("…");
  }
  const kelas = "mt-body-s-strong inline-flex size-11 items-center justify-center rounded-md md:size-9";
  return (
    <nav aria-label="Halaman" className={cn("flex items-center justify-center gap-1", className)}>
      <button type="button" disabled={halaman <= 1} onClick={() => onUbah(halaman - 1)} aria-label="Halaman sebelumnya" className={cn(kelas, "text-text-secondary hover:bg-action-ghost-hover disabled:text-text-disabled")}>
        <ChevronLeft size={18} aria-hidden />
      </button>
      {nomor.map((n, i) =>
        n === "…" ? (
          <span key={"e" + i} className="px-1 text-text-muted" aria-hidden>
            …
          </span>
        ) : (
          <button
            key={n}
            type="button"
            onClick={() => onUbah(n)}
            aria-current={n === halaman ? "page" : undefined}
            className={cn(kelas, n === halaman ? "bg-action-primary text-text-on-brand" : "text-text-primary hover:bg-action-ghost-hover", "hidden sm:inline-flex", n === halaman && "inline-flex")}
          >
            {n}
          </button>
        ),
      )}
      <span className="mt-body-s px-2 text-text-secondary sm:hidden">
        {halaman} / {total}
      </span>
      <button type="button" disabled={halaman >= total} onClick={() => onUbah(halaman + 1)} aria-label="Halaman berikutnya" className={cn(kelas, "text-text-secondary hover:bg-action-ghost-hover disabled:text-text-disabled")}>
        <ChevronRight size={18} aria-hidden />
      </button>
    </nav>
  );
}
