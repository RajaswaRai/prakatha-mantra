"use client";

import { forwardRef, useId } from "react";
import { Check, ChevronDown, Lock, Search as IkonCari, X } from "lucide-react";
import { cn } from "@/lib/utils";

/* ---------- Field: label terlihat + bantuan + error + hitungan karakter (§8.7, §10) ---------- */

interface PropsField {
  label: string;
  id?: string;
  bantuan?: string;
  error?: string;
  wajib?: boolean;
  maks?: number;
  panjang?: number;
  labelTersembunyi?: boolean;
  terkunci?: boolean;
  className?: string;
  children: (p: { id: string; describedBy?: string; invalid: boolean }) => React.ReactNode;
}

export function Field({ label, id, bantuan, error, wajib, maks, panjang, labelTersembunyi, terkunci, className, children }: PropsField) {
  const otomatis = useId();
  const idEl = id ?? otomatis;
  const idBantuan = bantuan || maks ? idEl + "-bantuan" : undefined;
  const idError = error ? idEl + "-error" : undefined;
  const describedBy = [idError, idBantuan].filter(Boolean).join(" ") || undefined;
  const lewat = maks !== undefined && panjang !== undefined && panjang > maks;
  return (
    <div className={cn("flex min-w-0 flex-col gap-1.5", className)}>
      <label htmlFor={idEl} className={cn("mt-body-s-strong flex items-center gap-1.5 text-text-primary", labelTersembunyi && "sr-only")}>
        {label}
        {wajib ? (
          <span className="text-status-danger-text" aria-hidden>
            *
          </span>
        ) : null}
        {terkunci ? <Lock size={12} className="text-text-muted" aria-label="Terkunci, diisi otomatis" /> : null}
      </label>
      {children({ id: idEl, describedBy, invalid: !!error || lewat })}
      {error ? (
        <p id={idError} className="mt-caption text-status-danger-text" role="alert">
          {error}
        </p>
      ) : null}
      {bantuan || maks ? (
        <p id={idBantuan} className="mt-caption flex justify-between gap-3 text-text-muted">
          <span className="min-w-0">{bantuan ?? (maks ? `Maks. ${maks} karakter` : "")}</span>
          {maks !== undefined ? (
            <span className={cn("shrink-0 tabular-nums", lewat && "text-status-danger-text")} aria-live="polite">
              {panjang ?? 0}/{maks}
            </span>
          ) : null}
        </p>
      ) : null}
    </div>
  );
}

const kelasInput =
  "mt-body-m w-full min-w-0 rounded-md border bg-bg-surface px-3 text-text-primary placeholder:text-text-muted transition-colors duration-150 hover:border-border-input-hover disabled:cursor-not-allowed disabled:bg-bg-surface-sunken disabled:text-text-disabled read-only:bg-bg-surface-sunken focus-visible:outline-2 focus-visible:outline-offset-0 focus-visible:outline-border-focus";

export const Input = forwardRef<HTMLInputElement, React.InputHTMLAttributes<HTMLInputElement> & { invalid?: boolean }>(
  function Input({ className, invalid, ...p }, ref) {
    return (
      <input
        ref={ref}
        {...p}
        aria-invalid={invalid || undefined}
        className={cn(kelasInput, "min-h-11 md:min-h-10", invalid ? "border-border-input-error" : "border-border-input", className)}
      />
    );
  },
);

export const Textarea = forwardRef<HTMLTextAreaElement, React.TextareaHTMLAttributes<HTMLTextAreaElement> & { invalid?: boolean }>(
  function Textarea({ className, invalid, rows = 4, ...p }, ref) {
    return (
      <textarea
        ref={ref}
        rows={rows}
        {...p}
        aria-invalid={invalid || undefined}
        className={cn(kelasInput, "resize-y py-2.5", invalid ? "border-border-input-error" : "border-border-input", className)}
      />
    );
  },
);

export const Select = forwardRef<HTMLSelectElement, React.SelectHTMLAttributes<HTMLSelectElement> & { invalid?: boolean }>(
  function Select({ className, invalid, children, ...p }, ref) {
    return (
      <div className="relative min-w-0">
        <select
          ref={ref}
          {...p}
          aria-invalid={invalid || undefined}
          className={cn(
            kelasInput,
            "min-h-11 appearance-none truncate pr-9 md:min-h-10",
            invalid ? "border-border-input-error" : "border-border-input",
            className,
          )}
        >
          {children}
        </select>
        <ChevronDown size={16} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden />
      </div>
    );
  },
);

/** Kotak cari dengan ikon & tombol hapus. */
export function Search({
  nilai,
  onUbah,
  placeholder = "Cari…",
  label = "Cari",
  className,
}: {
  nilai: string;
  onUbah: (v: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}) {
  return (
    <div role="search" className={cn("relative min-w-0", className)}>
      <IkonCari size={18} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" aria-hidden />
      <input
        type="search"
        value={nilai}
        onChange={(e) => onUbah(e.target.value)}
        placeholder={placeholder}
        aria-label={label}
        className={cn(kelasInput, "min-h-11 border-border-input pl-10 pr-10 md:min-h-10 [&::-webkit-search-cancel-button]:hidden")}
      />
      {nilai ? (
        <button
          type="button"
          onClick={() => onUbah("")}
          aria-label="Hapus pencarian"
          className="absolute right-1 top-1/2 inline-flex size-9 -translate-y-1/2 items-center justify-center rounded-md text-text-muted hover:bg-action-ghost-hover md:size-8"
        >
          <X size={16} aria-hidden />
        </button>
      ) : null}
    </div>
  );
}

/** Switch dengan role="switch". Target sentuh 44px di HP lewat padding label. */
export function Switch({
  nyala,
  onUbah,
  label,
  keterangan,
  disabled,
  labelTersembunyi,
  className,
}: {
  nyala: boolean;
  onUbah: (v: boolean) => void;
  label: string;
  keterangan?: string;
  disabled?: boolean;
  labelTersembunyi?: boolean;
  className?: string;
}) {
  const id = useId();
  return (
    <div className={cn("flex min-h-11 items-center justify-between gap-4 py-1", className)}>
      <div className={cn("min-w-0", labelTersembunyi && "sr-only")}>
        <label htmlFor={id} className="mt-body-s-strong block text-text-primary">
          {label}
        </label>
        {keterangan ? (
          <p id={id + "-ket"} className="mt-caption text-text-muted">
            {keterangan}
          </p>
        ) : null}
      </div>
      <button
        id={id}
        type="button"
        role="switch"
        aria-checked={nyala}
        aria-describedby={keterangan ? id + "-ket" : undefined}
        disabled={disabled}
        onClick={() => onUbah(!nyala)}
        className="group relative inline-flex h-11 w-14 shrink-0 items-center justify-center rounded-full disabled:cursor-not-allowed disabled:opacity-60"
      >
        <span
          aria-hidden
          className={cn(
            "flex h-6 w-11 items-center rounded-full p-0.5 transition-colors duration-150",
            nyala ? "bg-action-primary" : "bg-border-strong",
          )}
        >
          <span
            className={cn(
              "size-5 rounded-full bg-bg-surface shadow-sm transition-transform duration-150 ease-out",
              nyala ? "translate-x-5" : "translate-x-0",
            )}
          />
        </span>
        <span className="sr-only">{nyala ? "Aktif" : "Nonaktif"}</span>
      </button>
    </div>
  );
}

export function Checkbox({
  centang,
  onUbah,
  label,
  keterangan,
  disabled,
  invalid,
  describedBy,
  id: idLuar,
}: {
  centang: boolean;
  onUbah: (v: boolean) => void;
  label: React.ReactNode;
  keterangan?: string;
  disabled?: boolean;
  invalid?: boolean;
  describedBy?: string;
  id?: string;
}) {
  const otomatis = useId();
  const id = idLuar ?? otomatis;
  return (
    <label htmlFor={id} className="flex min-h-11 cursor-pointer items-start gap-3 py-2">
      <span className="relative mt-0.5 inline-flex size-5 shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={centang}
          disabled={disabled}
          aria-invalid={invalid || undefined}
          aria-describedby={describedBy}
          onChange={(e) => onUbah(e.target.checked)}
          className={cn(
            "peer size-5 appearance-none rounded-xs border bg-bg-surface checked:border-action-primary checked:bg-action-primary",
            invalid ? "border-border-input-error" : "border-border-input",
          )}
        />
        <Check size={14} className="pointer-events-none absolute inset-0 m-auto hidden text-text-on-brand peer-checked:block" aria-hidden />
      </span>
      <span className="min-w-0">
        <span className="mt-body-m block text-text-primary">{label}</span>
        {keterangan ? <span className="mt-caption block text-text-muted">{keterangan}</span> : null}
      </span>
    </label>
  );
}

export function Radio({
  nama,
  nilai,
  terpilih,
  onPilih,
  label,
  keterangan,
}: {
  nama: string;
  nilai: string;
  terpilih: boolean;
  onPilih: (v: string) => void;
  label: React.ReactNode;
  keterangan?: string;
}) {
  const id = useId();
  return (
    <label
      htmlFor={id}
      className={cn(
        "flex min-h-11 cursor-pointer items-start gap-3 rounded-lg border p-3 transition-colors",
        terpilih ? "border-action-primary bg-action-primary-subtle" : "border-border-default hover:bg-bg-hover",
      )}
    >
      <input
        id={id}
        type="radio"
        name={nama}
        value={nilai}
        checked={terpilih}
        onChange={() => onPilih(nilai)}
        className="mt-0.5 size-5 shrink-0 accent-[var(--mt-action-primary)]"
      />
      <span className="min-w-0">
        <span className="mt-body-s-strong block text-text-primary">{label}</span>
        {keterangan ? <span className="mt-caption block text-text-secondary">{keterangan}</span> : null}
      </span>
    </label>
  );
}

/** Ringkasan error di atas form saat kirim gagal (§10). */
export function RingkasanError({ galat, judul = "Periksa lagi isian berikut" }: { galat: { id: string; pesan: string }[]; judul?: string }) {
  if (!galat.length) return null;
  return (
    <div role="alert" tabIndex={-1} className="rounded-lg border border-status-danger-border bg-status-danger-bg p-4 text-status-danger-text">
      <p className="mt-body-s-strong">{judul}</p>
      <ul className="mt-2 list-disc space-y-1 pl-5">
        {galat.map((g) => (
          <li key={g.id} className="mt-body-s">
            <a href={"#" + g.id} className="underline underline-offset-2">
              {g.pesan}
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
