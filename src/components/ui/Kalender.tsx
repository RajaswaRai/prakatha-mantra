"use client";

import { useEffect, useMemo, useRef } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/utils";
import { keIso, keTanggal, namaBulan, tanggalPenuh } from "@/lib/format";
import { KELAS_KATEGORI } from "./Badge";
import type { Kategori } from "@/data/organisasi";
import { Button, IconButton } from "./Button";

export interface ItemKalender {
  judul: string;
  kategori: Kategori;
  kudaftar?: boolean;
}

const NAMA_HARI = ["Sen", "Sel", "Rab", "Kam", "Jum", "Sab", "Min"];

function hariDalamGrid(bulan: Date) {
  const awal = new Date(bulan.getFullYear(), bulan.getMonth(), 1);
  const geser = (awal.getDay() + 6) % 7; // Senin = 0
  const mulai = new Date(awal);
  mulai.setDate(awal.getDate() - geser);
  const total = Math.ceil((geser + new Date(bulan.getFullYear(), bulan.getMonth() + 1, 0).getDate()) / 7) * 7;
  return Array.from({ length: total }, (_, i) => {
    const d = new Date(mulai);
    d.setDate(mulai.getDate() + i);
    return d;
  });
}

/**
 * Kalender bulan (desktop/tablet) + strip tanggal yang bisa digeser (HP).
 * Sel tanggal bisa dioperasikan dengan panah keyboard (roving tabindex), Enter memilih.
 * Penanda maroon = acara yang sudah kudaftar; status juga diberi teks (bukan hanya warna).
 */
export function Kalender({
  bulan,
  onGantiBulan,
  terpilih,
  onPilih,
  hariIni,
  acara,
  judul = "Kalender acara",
}: {
  bulan: Date;
  onGantiBulan: (d: Date) => void;
  terpilih: string;
  onPilih: (iso: string) => void;
  hariIni: string;
  acara: Record<string, ItemKalender[]>;
  judul?: string;
}) {
  const hari = useMemo(() => hariDalamGrid(bulan), [bulan]);
  const gridRef = useRef<HTMLDivElement>(null);
  const stripRef = useRef<HTMLDivElement>(null);
  const bln = bulan.getMonth();

  useEffect(() => {
    stripRef.current?.querySelector<HTMLElement>('[data-terpilih="true"]')?.scrollIntoView({ inline: "center", block: "nearest" });
  }, [terpilih]);

  const geserBulan = (n: number) => onGantiBulan(new Date(bulan.getFullYear(), bulan.getMonth() + n, 1));

  const diKey = (e: React.KeyboardEvent, iso: string) => {
    const langkah: Record<string, number> = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (!(e.key in langkah)) return;
    e.preventDefault();
    const d = keTanggal(iso);
    d.setDate(d.getDate() + langkah[e.key]!);
    const baru = keIso(d);
    if (d.getMonth() !== bln) onGantiBulan(new Date(d.getFullYear(), d.getMonth(), 1));
    onPilih(baru);
    requestAnimationFrame(() => gridRef.current?.querySelector<HTMLElement>(`[data-iso="${baru}"]`)?.focus());
  };

  const hariBulanIni = hari.filter((d) => d.getMonth() === bln);

  return (
    <section aria-label={judul} className="overflow-hidden rounded-xl border border-border-default bg-bg-surface">
      <div className="flex flex-wrap items-center gap-2 px-3 py-2 md:px-5 md:py-3">
        <IconButton ikon={ChevronLeft} label="Bulan sebelumnya" onClick={() => geserBulan(-1)} />
        <h2 className="mt-heading-h3 min-w-36 text-center text-text-heading md:text-left" aria-live="polite">
          {namaBulan(bulan)}
        </h2>
        <IconButton ikon={ChevronRight} label="Bulan berikutnya" onClick={() => geserBulan(1)} />
        <Button
          varian="secondary"
          ukuran="s"
          onClick={() => {
            const h = keTanggal(hariIni);
            onGantiBulan(new Date(h.getFullYear(), h.getMonth(), 1));
            onPilih(hariIni);
          }}
        >
          Hari ini
        </Button>
        <div className="ml-auto hidden items-center gap-4 md:flex">
          <span className="mt-caption flex items-center gap-1.5 text-text-secondary">
            <span className="size-3 rounded-xs bg-action-accent" aria-hidden /> Sudah kamu daftar
          </span>
          <span className="mt-caption flex items-center gap-1.5 text-text-secondary">
            <span className="size-3 rounded-xs bg-kategori-teknologi-bg" aria-hidden /> Acara lain (warna = kategori)
          </span>
        </div>
      </div>

      {/* HP: strip tanggal */}
      <div ref={stripRef} className="tanpa-scrollbar flex snap-x gap-1.5 overflow-x-auto border-t border-border-subtle px-3 py-3 md:hidden" role="listbox" aria-label="Pilih tanggal">
        {hariBulanIni.map((d) => {
          const iso = keIso(d);
          const on = iso === terpilih;
          const ada = acara[iso] ?? [];
          const kudaftar = ada.some((a) => a.kudaftar);
          return (
            <button
              key={iso}
              type="button"
              role="option"
              aria-selected={on}
              data-terpilih={on}
              onClick={() => onPilih(iso)}
              aria-label={`${tanggalPenuh(d)}${ada.length ? `, ${ada.length} acara` : ""}${kudaftar ? ", ada yang sudah kamu daftar" : ""}`}
              className={cn(
                "flex min-h-16 w-12 shrink-0 snap-center flex-col items-center justify-center gap-0.5 rounded-lg border",
                on ? "border-action-primary bg-action-primary text-text-on-brand" : "border-border-subtle text-text-primary",
                iso === hariIni && !on && "border-border-focus",
              )}
            >
              <span className={cn("mt-label-s", on ? "" : "text-text-muted")}>{NAMA_HARI[(d.getDay() + 6) % 7]}</span>
              <span className="mt-body-m-strong">{d.getDate()}</span>
              <span className="flex h-1.5 gap-0.5" aria-hidden>
                {kudaftar ? <span className={cn("size-1.5 rounded-full", on ? "bg-text-on-brand" : "bg-action-accent")} /> : null}
                {ada.length && !kudaftar ? <span className={cn("size-1.5 rounded-full", on ? "bg-text-on-brand" : "bg-misc-calendar-event-dot")} /> : null}
              </span>
            </button>
          );
        })}
      </div>

      {/* Tablet & desktop: grid bulan */}
      <div className="hidden md:block">
        <div className="grid grid-cols-7 border-y border-border-default bg-bg-surface-sunken" aria-hidden>
          {NAMA_HARI.map((h) => (
            <div key={h} className="mt-label-s px-2.5 py-2 text-text-muted">
              {h}
            </div>
          ))}
        </div>
        <div ref={gridRef} role="grid" aria-label={namaBulan(bulan)} className="grid grid-cols-7">
          {hari.map((d, i) => {
            const iso = keIso(d);
            const diBulan = d.getMonth() === bln;
            const on = iso === terpilih;
            const now = iso === hariIni;
            const ev = acara[iso] ?? [];
            const akhirPekan = i % 7 >= 5;
            return (
              <div
                key={iso}
                role="gridcell"
                tabIndex={on ? 0 : -1}
                data-iso={iso}
                aria-selected={on}
                aria-label={`${tanggalPenuh(d)}${ev.length ? `, ${ev.length} acara` : ", tidak ada acara"}${ev.some((x) => x.kudaftar) ? ", ada yang sudah kamu daftar" : ""}`}
                onClick={() => onPilih(iso)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    onPilih(iso);
                  } else diKey(e, iso);
                }}
                className={cn(
                  "relative flex h-[88px] min-w-0 cursor-pointer flex-col gap-1 border-b border-r border-border-subtle p-1.5 text-left transition-colors xl:h-[116px] xl:p-2",
                  i % 7 === 6 && "border-r-0",
                  akhirPekan && "bg-misc-calendar-weekend",
                  on && "z-10 bg-bg-selected outline-2 -outline-offset-2 outline-border-focus",
                  !on && "hover:bg-bg-hover",
                )}
              >
                <span
                  className={cn(
                    "mt-body-s-strong inline-flex size-6 items-center justify-center rounded-full",
                    on ? "bg-action-primary text-text-on-brand" : now ? "ring-2 ring-border-focus text-text-heading" : diBulan ? "text-text-primary" : "text-text-muted",
                  )}
                >
                  {d.getDate()}
                </span>
                {ev.slice(0, 2).map((x, j) => (
                  <span
                    key={j}
                    className={cn(
                      "mt-caption truncate rounded-xs px-1.5 py-0.5",
                      x.kudaftar ? "bg-action-accent text-text-on-accent" : KELAS_KATEGORI[x.kategori].tag,
                      "hidden xl:block",
                    )}
                  >
                    {x.judul}
                  </span>
                ))}
                {ev.length ? (
                  <span className="flex flex-wrap gap-1 xl:hidden" aria-hidden>
                    {ev.slice(0, 4).map((x, j) => (
                      <span key={j} className={cn("size-2 rounded-full", x.kudaftar ? "bg-action-accent" : KELAS_KATEGORI[x.kategori].titik)} />
                    ))}
                  </span>
                ) : null}
                {ev.length > 2 ? <span className="mt-caption hidden text-text-link xl:block">+{ev.length - 2} lagi</span> : null}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
