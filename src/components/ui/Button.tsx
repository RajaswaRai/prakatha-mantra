"use client";

import Link from "next/link";
import { forwardRef } from "react";
import { Loader2, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";

export type VarianTombol = "primary" | "secondary" | "ghost" | "danger" | "link";
export type UkuranTombol = "m" | "s";

const VARIAN: Record<VarianTombol, string> = {
  // Navy = satu-satunya warna tombol (§3.1)
  primary:
    "bg-action-primary text-text-on-brand hover:bg-action-primary-hover active:bg-action-primary-pressed disabled:bg-action-primary-disabled disabled:text-text-disabled",
  secondary:
    "bg-action-secondary text-action-secondary-text border border-action-secondary-border hover:bg-action-secondary-hover disabled:text-text-disabled",
  ghost: "text-action-ghost-text hover:bg-action-ghost-hover hover:text-text-primary disabled:text-text-disabled",
  danger:
    "bg-action-destructive text-text-on-destructive hover:bg-action-destructive-hover disabled:bg-action-primary-disabled disabled:text-text-disabled",
  link: "text-text-link hover:text-text-link-hover hover:underline underline-offset-4 disabled:text-text-disabled",
};

const UKURAN: Record<UkuranTombol, string> = {
  m: "mt-button-m min-h-11 md:min-h-10 px-4 gap-2",
  s: "mt-button-s min-h-11 md:min-h-8 px-3 gap-1.5",
};

interface DasarTombol {
  varian?: VarianTombol;
  ukuran?: UkuranTombol;
  ikonKiri?: LucideIcon;
  ikonKanan?: LucideIcon;
  memuat?: boolean;
  penuh?: boolean;
  className?: string;
  children?: React.ReactNode;
}

type PropsTombol = DasarTombol &
  Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "className" | "children"> & { href?: undefined };
type PropsTautan = DasarTombol & { href: string; target?: string; rel?: string; "aria-label"?: string; onClick?: () => void };

export function kelasTombol(varian: VarianTombol = "primary", ukuran: UkuranTombol = "m", penuh?: boolean) {
  return cn(
    "inline-flex shrink-0 items-center justify-center whitespace-nowrap rounded-md transition-colors duration-150 ease-out select-none disabled:cursor-not-allowed",
    varian === "link" ? "mt-button-m min-h-11 md:min-h-0 gap-1.5 px-0" : UKURAN[ukuran],
    VARIAN[varian],
    penuh && "w-full",
  );
}

export const Button = forwardRef<HTMLButtonElement, PropsTombol | PropsTautan>(function Button(props, ref) {
  const { varian = "primary", ukuran = "m", ikonKiri: Kiri, ikonKanan: Kanan, memuat, penuh, className, children } = props;
  const ukuranIkon = ukuran === "s" ? 16 : 18;
  const isi = (
    <>
      {memuat ? <Loader2 size={ukuranIkon} className="animate-spin" aria-hidden /> : Kiri ? <Kiri size={ukuranIkon} aria-hidden /> : null}
      {children}
      {Kanan && !memuat ? <Kanan size={ukuranIkon} aria-hidden /> : null}
    </>
  );
  const kelas = cn(kelasTombol(varian, ukuran, penuh), className);
  if ("href" in props && props.href !== undefined) {
    const { href, target, rel, onClick } = props;
    return (
      <Link href={href} target={target} rel={rel} className={kelas} aria-label={props["aria-label"]} onClick={onClick}>
        {isi}
      </Link>
    );
  }
  const {
    varian: _v,
    ukuran: _u,
    ikonKiri: _k,
    ikonKanan: _ka,
    memuat: _m,
    penuh: _p,
    className: _c,
    children: _ch,
    ...sisa
  } = props as PropsTombol;
  void _v; void _u; void _k; void _ka; void _m; void _p; void _c; void _ch;
  return (
    <button
      ref={ref}
      type={sisa.type ?? "button"}
      {...sisa}
      disabled={sisa.disabled || memuat}
      aria-busy={memuat || undefined}
      className={kelas}
    >
      {isi}
    </button>
  );
});

interface PropsIkon extends Omit<React.ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  ikon: LucideIcon;
  label: string;
  ukuran?: "m" | "s";
  varian?: "ghost" | "secondary";
  titik?: boolean;
  href?: string;
}

/** Tombol ikon: label wajib (aria-label + tooltip bawaan). Target sentuh 44px di HP. */
export const IconButton = forwardRef<HTMLButtonElement, PropsIkon>(function IconButton(
  { ikon: Ikon, label, ukuran = "m", varian = "ghost", titik, className, href, ...sisa },
  ref,
) {
  const kelas = cn(
    "relative inline-flex shrink-0 items-center justify-center rounded-md transition-colors duration-150 ease-out",
    ukuran === "m" ? "size-11 md:size-10" : "size-11 md:size-8",
    varian === "ghost"
      ? "text-text-secondary hover:bg-action-ghost-hover hover:text-text-primary"
      : "border border-action-secondary-border bg-action-secondary text-action-secondary-text hover:bg-action-secondary-hover",
    className,
  );
  const isi = (
    <>
      <Ikon size={ukuran === "m" ? 20 : 18} aria-hidden />
      {titik ? <span className="absolute right-2 top-2 size-2 rounded-full bg-misc-unread-dot ring-2 ring-bg-page" aria-hidden /> : null}
    </>
  );
  if (href)
    return (
      <Link href={href} className={kelas} aria-label={label} title={label}>
        {isi}
      </Link>
    );
  return (
    <button ref={ref} type="button" aria-label={label} title={label} className={kelas} {...sisa}>
      {isi}
    </button>
  );
});

/** Tombol "Masuk/Daftar dengan Google" — tampilan saja; aksinya simulasi pemilih persona. */
export function TombolGoogle({
  children = "Masuk dengan Google",
  className,
  ...sisa
}: React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      type="button"
      {...sisa}
      className={cn(
        "mt-button-m inline-flex min-h-12 w-full items-center justify-center gap-3 rounded-md border border-action-secondary-border bg-action-secondary px-4 text-action-secondary-text transition-colors hover:bg-action-secondary-hover",
        className,
      )}
    >
      <LogoGoogle />
      {children}
    </button>
  );
}

/* Logo "G" netral satu warna (pakai currentColor) agar tidak memakai hex merek di komponen. */
function LogoGoogle() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden fill="currentColor">
      <path d="M21.6 12.23c0-.68-.06-1.36-.18-2.02H12v3.83h5.4a4.62 4.62 0 0 1-2 3.03v2.5h3.24c1.9-1.75 2.96-4.33 2.96-7.34Z" />
      <path d="M12 22c2.7 0 4.98-.9 6.64-2.43l-3.24-2.5c-.9.6-2.05.96-3.4.96-2.6 0-4.82-1.76-5.6-4.13H3.06v2.58A10 10 0 0 0 12 22Z" opacity=".75" />
      <path d="M6.4 13.9a6 6 0 0 1 0-3.8V7.52H3.06a10 10 0 0 0 0 8.96L6.4 13.9Z" opacity=".55" />
      <path d="M12 5.97c1.47 0 2.8.5 3.84 1.5l2.88-2.88A9.65 9.65 0 0 0 12 2a10 10 0 0 0-8.94 5.52L6.4 10.1C7.18 7.73 9.4 5.97 12 5.97Z" opacity=".9" />
    </svg>
  );
}
