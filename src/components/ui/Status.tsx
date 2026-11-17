"use client";

import { AlertTriangle, Inbox, RotateCcw, SearchX, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button } from "./Button";

/** EmptyState + aksi (§4). */
export function EmptyState({
  judul,
  isi,
  ikon: Ikon = Inbox,
  tipe,
  aksi,
  className,
  ringkas,
}: {
  judul: string;
  isi?: React.ReactNode;
  ikon?: LucideIcon;
  tipe?: "pencarian";
  aksi?: React.ReactNode;
  className?: string;
  ringkas?: boolean;
}) {
  const I = tipe === "pencarian" ? SearchX : Ikon;
  return (
    <div
      className={cn(
        "flex flex-col items-center rounded-xl border border-dashed border-border-default text-center",
        ringkas ? "gap-2 p-5" : "gap-3 px-6 py-10",
        className,
      )}
    >
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-bg-surface-sunken text-text-muted">
        <I size={22} aria-hidden />
      </span>
      <p className="mt-heading-h4 text-text-heading">{judul}</p>
      {isi ? <div className="mt-body-s max-w-md text-text-secondary">{isi}</div> : null}
      {aksi ? <div className="mt-1 flex flex-wrap justify-center gap-2">{aksi}</div> : null}
    </div>
  );
}

/** State error dengan "Coba lagi" (§4). */
export function Galat({ pesan = "Data gagal dimuat. Periksa koneksi lalu coba lagi.", onUlangi }: { pesan?: string; onUlangi: () => void }) {
  return (
    <div role="alert" className="flex flex-col items-center gap-3 rounded-xl border border-status-danger-border bg-status-danger-bg px-6 py-8 text-center">
      <AlertTriangle size={24} className="text-status-danger-icon" aria-hidden />
      <p className="mt-body-m-strong text-status-danger-text">{pesan}</p>
      <Button varian="secondary" ukuran="s" ikonKiri={RotateCcw} onClick={onUlangi}>
        Coba lagi
      </Button>
    </div>
  );
}

export function Skeleton({ className }: { className?: string }) {
  return <span aria-hidden className={cn("kilau block rounded-md", className)} />;
}

/** Pola skeleton siap pakai. */
export function SkeletonDaftar({ baris = 4, tipe = "baris" }: { baris?: number; tipe?: "baris" | "kartu" | "stat" }) {
  return (
    <div role="status" aria-label="Memuat" className={cn(tipe === "kartu" ? "grid gap-4 sm:grid-cols-2 xl:grid-cols-3" : tipe === "stat" ? "grid grid-cols-2 gap-3 xl:grid-cols-4" : "flex flex-col gap-3")}>
      {Array.from({ length: baris }).map((_, i) =>
        tipe === "kartu" ? (
          <div key={i} className="flex flex-col gap-3 rounded-xl border border-border-default p-5">
            <div className="flex gap-3">
              <Skeleton className="size-11 rounded-lg" />
              <div className="flex flex-1 flex-col gap-2">
                <Skeleton className="h-4 w-2/3" />
                <Skeleton className="h-3 w-1/3" />
              </div>
            </div>
            <Skeleton className="h-3 w-full" />
            <Skeleton className="h-3 w-4/5" />
          </div>
        ) : tipe === "stat" ? (
          <div key={i} className="flex flex-col gap-2 rounded-xl border border-border-default p-5">
            <Skeleton className="h-3 w-1/2" />
            <Skeleton className="h-7 w-2/3" />
          </div>
        ) : (
          <div key={i} className="flex items-center gap-3 rounded-lg border border-border-subtle p-3">
            <Skeleton className="size-9 rounded-full" />
            <div className="flex flex-1 flex-col gap-2">
              <Skeleton className="h-3.5 w-1/2" />
              <Skeleton className="h-3 w-1/3" />
            </div>
          </div>
        ),
      )}
      <span className="sr-only">Memuat…</span>
    </div>
  );
}

/** Pembungkus status muat: memuat → Skeleton, error → Galat, kosong → EmptyState, siap → isi. */
export function KeadaanMuat({
  status,
  onUlangi,
  kosong,
  skeleton,
  children,
}: {
  status: "memuat" | "error" | "siap";
  onUlangi: () => void;
  kosong?: React.ReactNode | false;
  skeleton?: React.ReactNode;
  children: React.ReactNode;
}) {
  if (status === "memuat") return <>{skeleton ?? <SkeletonDaftar />}</>;
  if (status === "error") return <Galat onUlangi={onUlangi} />;
  if (kosong) return <>{kosong}</>;
  return <>{children}</>;
}
