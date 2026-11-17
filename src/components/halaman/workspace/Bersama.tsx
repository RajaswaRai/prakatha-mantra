"use client";

import { cn } from "@/lib/utils";
import { HARI_INI_ISO } from "@/lib/hariIni";
import type { Keanggotaan } from "@/data/persona";
import type { AgendaInternal, Pengumuman } from "@/data/workspace";

/**
 * Kepala tab workspace (h2 — h1 sudah dipakai nama organisasi di ShellWorkspace).
 * §6.10: desktop judul + aksi sejajar; HP judul di atas, tombol utama lebar penuh di bawahnya.
 */
export function KepalaTab({
  judul,
  deskripsi,
  aksi,
  className,
}: {
  judul: string;
  deskripsi?: React.ReactNode;
  aksi?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("flex flex-col gap-3 md:flex-row md:items-end md:justify-between", className)}>
      <div className="min-w-0">
        <h2 className="mt-heading-h3 text-text-heading">{judul}</h2>
        {deskripsi ? <p className="mt-body-s mt-1 text-text-secondary">{deskripsi}</p> : null}
      </div>
      {aksi ? <div className="flex flex-col gap-2 sm:flex-row md:shrink-0 [&>*]:w-full sm:[&>*]:w-auto">{aksi}</div> : null}
    </div>
  );
}

/** Kartu info kecil bernada netral (bukan tombol). */
export function KotakInfo({ children, className, nada = "info" }: { children: React.ReactNode; className?: string; nada?: "info" | "accent" }) {
  return (
    <div
      className={cn(
        "mt-body-s rounded-lg border px-4 py-3",
        nada === "accent" ? "border-status-accent-border bg-status-accent-bg text-status-accent-text" : "border-status-info-border bg-status-info-bg text-status-info-text",
        className,
      )}
    >
      {children}
    </div>
  );
}

/** Bar simpan (SIMPANBAR §6.4): menempel di bawah layar di HP & tablet, biasa di desktop. */
export function BarSimpan({ children, keterangan }: { children: React.ReactNode; keterangan?: React.ReactNode }) {
  return (
    <div
      data-surface="raised"
      className="sticky bottom-[calc(56px+env(safe-area-inset-bottom))] z-20 -mx-4 flex flex-col gap-2 border-t border-border-default bg-bg-surface px-4 py-3 shadow-lg sm:flex-row sm:items-center md:bottom-0 md:mx-0 md:rounded-xl md:border xl:static xl:shadow-none"
    >
      <p className="mt-caption min-w-0 flex-1 text-text-muted">{keterangan}</p>
      <div className="flex flex-col gap-2 sm:flex-row [&>*]:w-full sm:[&>*]:w-auto">{children}</div>
    </div>
  );
}

/** Apakah pengumuman ini ditujukan ke anggota dengan keanggotaan tsb. (pengurus inti melihat semua). */
export function untukSaya(p: Pengumuman, k: Keanggotaan, pengurus: boolean) {
  if (pengurus) return true;
  if (p.jadwal) return false;
  return p.untuk === "Semua anggota" || p.untuk === k.divisi;
}

/** Agenda yang terlihat: anggota hanya yang terbit & untuk semua/divisinya; pengurus melihat semua termasuk draf. */
export function agendaTerlihat(a: AgendaInternal, k: Keanggotaan, pengurus: boolean) {
  if (pengurus) return true;
  return a.status === "terbit" && (a.untuk === "Semua anggota" || a.untuk === k.divisi);
}

export const akanDatang = (iso: string) => iso >= HARI_INI_ISO;

/** Unduh teks sebagai berkas (CSV dibangkitkan di peramban, tanpa server). */
export function unduhTeks(nama: string, isi: string, tipe = "text/csv;charset=utf-8") {
  const blob = new Blob(["﻿" + isi], { type: tipe });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = nama;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function keCsv(baris: (string | number)[][]) {
  return baris.map((b) => b.map((s) => `"${String(s).replace(/"/g, '""')}"`).join(",")).join("\n");
}
