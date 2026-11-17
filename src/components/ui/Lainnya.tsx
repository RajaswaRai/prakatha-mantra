"use client";

import Link from "next/link";
import { useCallback, useEffect, useId, useRef, useState } from "react";
import {
  Bold,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  FileText,
  Heading2,
  Italic,
  Link2,
  List,
  ListOrdered,
  Quote,
  Upload,
  X,
  XCircle,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { Foto } from "./Avatar";

/* ---------- Logo Mantra (memakai token koreksi brand/logo-mark, §8.1) ---------- */

export function Logo({ sub = true, ukuran = 32, className, href = "/" }: { sub?: boolean; ukuran?: number; className?: string; href?: string | null }) {
  const isi = (
    <>
      <span
        aria-hidden
        className="inline-flex shrink-0 items-center justify-center bg-brand-logo-mark text-brand-logo-on"
        style={{ width: ukuran, height: ukuran, borderRadius: Math.round(ukuran * 0.28) }}
      >
        <Link2 size={Math.round(ukuran * 0.58)} strokeWidth={2.4} />
      </span>
      <span className="flex min-w-0 flex-col">
        <span className="mt-heading-h4 leading-5 text-text-heading">Mantra</span>
        {sub ? <span className="mt-label-s truncate text-text-muted">Pusat Kemahasiswaan · Univ. Nusantara</span> : null}
      </span>
    </>
  );
  if (href === null) return <span className={cn("flex min-w-0 items-center gap-2.5", className)}>{isi}</span>;
  return (
    <Link href={href} className={cn("flex min-h-11 min-w-0 items-center gap-2.5 rounded-md md:min-h-0", className)} aria-label="Mantra, ke beranda">
      {isi}
    </Link>
  );
}

/* ---------- Riwayat (timeline status) ---------- */

export interface LangkahRiwayat {
  judul: string;
  ket?: string;
  waktu?: string;
  status: "selesai" | "aktif" | "menunggu" | "gagal";
}

export function Riwayat({ langkah, className }: { langkah: LangkahRiwayat[]; className?: string }) {
  return (
    <ol className={cn("flex flex-col", className)}>
      {langkah.map((l, i) => {
        const akhir = i === langkah.length - 1;
        const Ikon = l.status === "selesai" ? CheckCircle2 : l.status === "gagal" ? XCircle : Circle;
        return (
          <li key={l.judul + i} className="relative flex gap-3 pb-5 last:pb-0">
            {!akhir ? (
              <span
                aria-hidden
                className={cn("absolute left-[11px] top-6 bottom-0 w-0.5", l.status === "selesai" ? "bg-status-success-icon" : "bg-border-default")}
              />
            ) : null}
            <span
              className={cn(
                "relative z-10 mt-0.5 inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-bg-surface",
                l.status === "selesai" && "text-status-success-icon",
                l.status === "aktif" && "text-action-accent",
                l.status === "menunggu" && "text-text-disabled",
                l.status === "gagal" && "text-status-danger-icon",
              )}
            >
              <Ikon size={20} aria-hidden fill={l.status === "aktif" ? "currentColor" : "none"} className={l.status === "aktif" ? "opacity-90" : undefined} />
            </span>
            <div className="min-w-0">
              <p className={cn("mt-body-s-strong", l.status === "menunggu" ? "text-text-muted" : "text-text-primary")}>
                {l.judul}
                <span className="sr-only">
                  {" "}
                  ({l.status === "selesai" ? "selesai" : l.status === "aktif" ? "sedang berlangsung" : l.status === "gagal" ? "gagal" : "belum"})
                </span>
              </p>
              {l.ket ? <p className="mt-caption text-text-secondary">{l.ket}</p> : null}
              {l.waktu ? <p className="mt-caption text-text-muted">{l.waktu}</p> : null}
            </div>
          </li>
        );
      })}
    </ol>
  );
}

/* ---------- HeroCarousel (P01; satu foto → tanpa indikator/panah = P01b) ---------- */

export interface Slide {
  judul: string;
  label: string;
  href: string;
  src?: string;
}

export function HeroCarousel({ slide }: { slide: Slide[] }) {
  const [i, setI] = useState(0);
  const [jeda, setJeda] = useState(false);
  const banyak = slide.length > 1;
  useEffect(() => {
    if (!banyak || jeda) return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    if (mq.matches) return;
    const t = window.setInterval(() => setI((x) => (x + 1) % slide.length), 6000);
    return () => window.clearInterval(t);
  }, [banyak, jeda, slide.length]);
  const s = slide[i] ?? slide[0]!;
  return (
    <section
      aria-roledescription="carousel"
      aria-label="Cerita kampus"
      className="relative min-w-0"
      onMouseEnter={() => setJeda(true)}
      onMouseLeave={() => setJeda(false)}
      onFocus={() => setJeda(true)}
      onBlur={() => setJeda(false)}
    >
      <div aria-live={jeda ? "polite" : "off"} className="relative">
        <Foto rasio="4/3" src={s.src} alt={s.judul} keterangan={s.src ? undefined : `Foto: ${s.judul}`} prioritas className="rounded-2xl" sizes="(min-width: 1280px) 560px, 100vw" />
        <Link
          href={s.href}
          className="absolute inset-x-3 bottom-3 flex items-center gap-3 rounded-xl bg-bg-surface/95 p-3 shadow-md backdrop-blur hover:bg-bg-surface md:inset-x-4 md:bottom-4"
        >
          <span className="mt-label-m shrink-0 rounded-full bg-status-accent-bg px-2 py-0.5 text-status-accent-text">{s.label}</span>
          <span className="mt-body-s-strong line-clamp-1 min-w-0 flex-1 text-text-primary">{s.judul}</span>
          <ChevronRight size={16} className="shrink-0 text-text-link" aria-hidden />
        </Link>
      </div>
      {banyak ? (
        <div className="mt-3 flex items-center gap-2">
          <div className="flex items-center md:gap-1.5" role="group" aria-label="Pilih slide">
            {slide.map((x, k) => (
              <button
                key={x.judul}
                type="button"
                onClick={() => setI(k)}
                aria-label={`Slide ${k + 1}: ${x.judul}`}
                aria-current={k === i ? "true" : undefined}
                className="inline-flex size-11 items-center justify-center md:h-6 md:w-auto md:px-0.5"
              >
                <span className={cn("block h-1 rounded-full transition-all", k === i ? "w-5 bg-action-primary" : "w-1.5 bg-border-strong")} />
              </button>
            ))}
          </div>
          <span className="mt-caption ml-1 truncate text-text-secondary">
            {i + 1} / {slide.length}
          </span>
          <div className="ml-auto flex gap-1">
            <button
              type="button"
              onClick={() => setI((x) => (x - 1 + slide.length) % slide.length)}
              aria-label="Slide sebelumnya"
              className="inline-flex size-11 items-center justify-center rounded-full border border-action-secondary-border bg-action-secondary text-action-secondary-text hover:bg-action-secondary-hover md:size-9"
            >
              <ChevronLeft size={18} aria-hidden />
            </button>
            <button
              type="button"
              onClick={() => setI((x) => (x + 1) % slide.length)}
              aria-label="Slide berikutnya"
              className="inline-flex size-11 items-center justify-center rounded-full border border-action-secondary-border bg-action-secondary text-action-secondary-text hover:bg-action-secondary-hover md:size-9"
            >
              <ChevronRight size={18} aria-hidden />
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

/* ---------- UnggahBerkas (drag & drop; hanya nama berkas disimpan — demo) ---------- */

export function UnggahBerkas({
  label,
  bantuan = "PDF, JPG, atau PNG · maks. 5 MB",
  berkas,
  onUbah,
  terima = ".pdf,.jpg,.jpeg,.png",
  banyak,
  error,
}: {
  label: string;
  bantuan?: string;
  berkas: string[];
  onUbah: (b: string[]) => void;
  terima?: string;
  banyak?: boolean;
  error?: string;
}) {
  const id = useId();
  const [seret, setSeret] = useState(false);
  const ref = useRef<HTMLInputElement>(null);
  const tambah = (files: FileList | null) => {
    if (!files?.length) return;
    const nama = Array.from(files).map((f) => f.name);
    onUbah(banyak ? [...berkas, ...nama] : nama.slice(0, 1));
  };
  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <label htmlFor={id} className="mt-body-s-strong text-text-primary">
        {label}
      </label>
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setSeret(true);
        }}
        onDragLeave={() => setSeret(false)}
        onDrop={(e) => {
          e.preventDefault();
          setSeret(false);
          tambah(e.dataTransfer.files);
        }}
        className={cn(
          "flex flex-col items-center gap-2 rounded-lg border-2 border-dashed px-4 py-6 text-center transition-colors",
          seret ? "border-border-focus bg-bg-selected" : error ? "border-border-input-error" : "border-border-default bg-bg-surface-sunken",
        )}
      >
        <Upload size={22} className="text-text-muted" aria-hidden />
        <p className="mt-body-s text-text-secondary">
          Seret berkas ke sini, atau{" "}
          <button type="button" onClick={() => ref.current?.click()} className="mt-body-s-strong inline-flex min-h-11 items-center text-text-link underline underline-offset-2 md:min-h-0">
            pilih dari perangkat
          </button>
        </p>
        <p id={id + "-b"} className="mt-caption text-text-muted">
          {bantuan}
        </p>
        <input
          ref={ref}
          id={id}
          type="file"
          accept={terima}
          multiple={banyak}
          aria-describedby={id + "-b"}
          className="sr-only"
          onChange={(e) => tambah(e.target.files)}
        />
      </div>
      {error ? (
        <p className="mt-caption text-status-danger-text" role="alert">
          {error}
        </p>
      ) : null}
      {berkas.length ? (
        <ul className="flex flex-col gap-2">
          {berkas.map((b, i) => (
            <li key={b + i} className="flex min-w-0 items-center gap-2 rounded-md border border-border-default bg-bg-surface px-3 py-2">
              <FileText size={16} className="shrink-0 text-text-secondary" aria-hidden />
              <span className="mt-body-s min-w-0 flex-1 truncate text-text-primary" title={b}>
                {b}
              </span>
              <button
                type="button"
                onClick={() => onUbah(berkas.filter((_, k) => k !== i))}
                aria-label={`Hapus ${b}`}
                className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-text-muted hover:bg-action-ghost-hover md:size-9"
              >
                <X size={16} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}

/* ---------- ToolbarEditor + EditorTeks (rich text sederhana, contentEditable) ---------- */

const ALAT = [
  { cmd: "formatBlock", arg: "h2", ikon: Heading2, label: "Subjudul" },
  { cmd: "bold", ikon: Bold, label: "Tebal" },
  { cmd: "italic", ikon: Italic, label: "Miring" },
  { cmd: "formatBlock", arg: "blockquote", ikon: Quote, label: "Kutipan" },
  { cmd: "insertUnorderedList", ikon: List, label: "Daftar berpoin" },
  { cmd: "insertOrderedList", ikon: ListOrdered, label: "Daftar bernomor" },
  { cmd: "createLink", ikon: Link2, label: "Tautan" },
] as const;

export function ToolbarEditor({ onPerintah, className }: { onPerintah: (cmd: string, arg?: string) => void; className?: string }) {
  return (
    <div role="toolbar" aria-label="Format teks" className={cn("tanpa-scrollbar flex items-center gap-0.5 overflow-x-auto", className)}>
      {ALAT.map((a) => (
        <button
          key={a.label}
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={() => onPerintah(a.cmd, "arg" in a ? a.arg : undefined)}
          aria-label={a.label}
          title={a.label}
          className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-text-secondary hover:bg-action-ghost-hover hover:text-text-primary md:size-9"
        >
          <a.ikon size={18} aria-hidden />
        </button>
      ))}
    </div>
  );
}

export function EditorTeks({
  html,
  onUbah,
  label,
  placeholder = "Mulai menulis…",
  toolbarMenempel,
}: {
  html: string;
  onUbah: (h: string) => void;
  label: string;
  placeholder?: string;
  toolbarMenempel?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const awal = useRef(html);
  useEffect(() => {
    if (ref.current && ref.current.innerHTML !== html && document.activeElement !== ref.current) ref.current.innerHTML = html;
  }, [html]);
  useEffect(() => {
    if (ref.current) ref.current.innerHTML = awal.current;
  }, []);
  const perintah = useCallback(
    (cmd: string, arg?: string) => {
      ref.current?.focus();
      if (cmd === "createLink") {
        const url = window.prompt("Alamat tautan (https://…)");
        if (!url || !/^https?:\/\//.test(url)) return;
        document.execCommand(cmd, false, url);
      } else document.execCommand(cmd, false, arg);
      onUbah(ref.current?.innerHTML ?? "");
    },
    [onUbah],
  );
  return (
    <div className="min-w-0 rounded-lg border border-border-input bg-bg-surface focus-within:outline-2 focus-within:outline-border-focus">
      <ToolbarEditor
        onPerintah={perintah}
        className={cn("border-b border-border-subtle bg-bg-surface px-1 py-1", toolbarMenempel && "sticky top-14 z-10 rounded-t-lg md:top-16")}
      />
      <div
        ref={ref}
        role="textbox"
        aria-multiline="true"
        aria-label={label}
        contentEditable
        suppressContentEditableWarning
        data-placeholder={placeholder}
        onInput={(e) => onUbah((e.target as HTMLDivElement).innerHTML)}
        className="mt-artikel-isi min-h-72 px-4 py-4 text-text-primary outline-none empty:before:text-text-muted empty:before:content-[attr(data-placeholder)] md:px-6 [&_blockquote]:border-l-4 [&_blockquote]:border-action-accent [&_blockquote]:pl-4 [&_blockquote]:italic [&_h2]:my-3 [&_h2]:font-ui [&_h2]:text-2xl [&_h2]:font-bold [&_h2]:text-text-heading [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_ul]:list-disc [&_ul]:pl-6 [&_a]:text-text-link [&_a]:underline"
      />
    </div>
  );
}
