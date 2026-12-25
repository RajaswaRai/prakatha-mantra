import Link from "next/link";
import { ArrowUpRight, CalendarDays, CheckCircle2, Clock, MapPin, Users, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import type { Organisasi } from "@/data/organisasi";
import { hargaLabel, type Acara } from "@/data/acara";
import type { Artikel } from "@/data/artikel";
import { bulanPendek, formatAngka, hariPendek, keTanggal, tanggalPendek } from "@/lib/format";
import { Badge, LogoOrg, TagKategori } from "./Badge";
import { Foto } from "./Avatar";

export function Kartu({
  children,
  className,
  as: Tag = "div",
  ...p
}: { children: React.ReactNode; className?: string; as?: "div" | "section" | "article" | "aside" } & React.HTMLAttributes<HTMLElement>) {
  return (
    <Tag {...p} className={cn("min-w-0 rounded-xl border border-border-default bg-bg-surface", className)}>
      {children}
    </Tag>
  );
}

/** Blok bertajuk (judul + ikon + tautan) — pola BLOCK di Figma. */
export function Blok({
  judul,
  ikon: Ikon,
  tautan,
  aksi,
  children,
  className,
  nada,
  idJudul,
}: {
  judul: string;
  ikon?: LucideIcon;
  tautan?: { label: string; href: string };
  aksi?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  nada?: "accent";
  idJudul?: string;
}) {
  return (
    <section
      aria-labelledby={idJudul}
      className={cn(
        "flex min-w-0 flex-col gap-4 rounded-xl border p-4 md:p-5",
        nada === "accent" ? "border-status-accent-border bg-status-accent-bg" : "border-border-default bg-bg-surface",
        className,
      )}
    >
      <div className="flex min-w-0 items-center gap-2">
        {Ikon ? <Ikon size={18} className="shrink-0 text-text-secondary" aria-hidden /> : null}
        <h2 id={idJudul} className="mt-heading-h4 min-w-0 flex-1 truncate text-text-heading">
          {judul}
        </h2>
        {aksi}
        {tautan ? (
          <Link href={tautan.href} className="mt-body-s-strong inline-flex min-h-11 min-w-11 shrink-0 items-center justify-end text-text-link hover:text-text-link-hover hover:underline md:min-h-0 md:min-w-0">
            {tautan.label}
          </Link>
        ) : null}
      </div>
      {children}
    </section>
  );
}

/** Angka/Stat. Label boleh dua baris; angka tetap gaya Angka/Stat (§6.1). */
export function Stat({
  angka,
  label,
  sub,
  subNada,
  className,
}: {
  angka: string;
  label: string;
  sub?: string;
  subNada?: "accent" | "success" | "maroon";
  className?: string;
}) {
  return (
    <div className={cn("@container flex min-w-0 flex-col gap-1 rounded-xl border border-border-default bg-bg-surface p-4 md:p-5", className)}>
      <p className="mt-body-s line-clamp-2 text-text-secondary">{label}</p>
      {/* Angka panjang (mis. saldo Rp12.492.500) mengecil mengikuti lebar kartu agar tidak terpotong di HP 2×2. */}
      <p
        className="mt-angka-stat truncate tabular-nums text-text-heading"
        title={angka}
        style={angka.length > 7 ? { fontSize: `min(1.75rem, calc(100cqi / ${(angka.length * 0.62).toFixed(2)}))` } : undefined}
      >
        {angka}
      </p>
      {sub ? (
        <p
          className={cn(
            "mt-caption line-clamp-2",
            subNada === "accent" ? "text-status-accent-text" : subNada === "success" ? "text-status-success-text" : subNada === "maroon" ? "text-action-accent" : "text-text-muted",
          )}
        >
          {sub}
        </p>
      ) : null}
    </div>
  );
}

export function BadgePendaftaran({ o }: { o: Organisasi }) {
  const p = o.pendaftaran;
  if (p.status === "ditutup") return <Badge nada="neutral">Pendaftaran ditutup</Badge>;
  if (p.sisaHari !== undefined && p.sisaHari <= 10)
    return (
      <Badge nada="warning" ikon={Clock}>
        {p.label}
      </Badge>
    );
  if (p.status === "audisi") return <Badge nada="info" ikon={CalendarDays}>{p.label}</Badge>;
  return <Badge nada="success">{p.label === "Dibuka" ? "Pendaftaran dibuka" : p.label}</Badge>;
}

export function KartuOrganisasi({
  o,
  href,
  bergabung,
  jabatan,
  ringkas,
}: {
  o: Organisasi;
  href: string;
  bergabung?: boolean;
  jabatan?: string;
  ringkas?: boolean;
}) {
  return (
    <article className="group relative flex min-w-0 flex-col gap-4 rounded-xl border border-border-default bg-bg-surface p-4 transition-shadow duration-150 hover:shadow-sm md:p-5">
      <div className="flex min-w-0 items-start gap-3">
        <LogoOrg kategori={o.kategori} teks={o.logo} />
        <div className="min-w-0 flex-1">
          <h3 className="mt-heading-h4 line-clamp-2 text-text-heading" title={o.nama}>
            <Link href={href} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none">
              {o.nama}
            </Link>
          </h3>
          <p className="mt-caption mt-0.5 truncate text-text-muted">
            {o.jenis} · {o.fakultas} · {formatAngka(o.anggota)} anggota
          </p>
        </div>
      </div>
      {!ringkas ? <p className="mt-body-s line-clamp-2 text-text-secondary">{o.deskripsi}</p> : null}
      <div className="mt-auto flex flex-wrap items-center gap-2">
        <TagKategori kategori={o.kategori} />
        {bergabung ? (
          <Badge nada="brand" ikon={CheckCircle2}>
            Sudah bergabung{jabatan ? ` · ${jabatan}` : ""}
          </Badge>
        ) : (
          <BadgePendaftaran o={o} />
        )}
      </div>
      {/* peka fokus: kartu seluruhnya bisa diklik; cincin fokus di kartu */}
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-xl ring-border-focus ring-offset-2 group-has-[a:focus-visible]:ring-2" />
    </article>
  );
}

/** Blok tanggal maroon (penanda, §3.1). */
export function BlokTanggal({ iso, className }: { iso: string; className?: string }) {
  const t = keTanggal(iso);
  return (
    <div className={cn("flex w-14 shrink-0 flex-col items-center justify-center rounded-lg bg-action-accent-subtle py-2 text-action-accent", className)}>
      <span className="mt-label-s">{bulanPendek(iso)}</span>
      <span className="text-xl font-bold leading-6">{t.getDate()}</span>
      <span className="mt-label-s text-action-accent-subtle-text">{hariPendek(iso)}</span>
    </div>
  );
}

export function KartuAcara({ a, href, terdaftar }: { a: Acara; href: string; terdaftar?: boolean }) {
  const sisa = a.kuota - a.terdaftar;
  return (
    <article className="group relative flex min-w-0 gap-4 rounded-xl border border-border-default bg-bg-surface p-4 transition-shadow hover:shadow-sm">
      <BlokTanggal iso={a.tanggal} />
      <div className="flex min-w-0 flex-1 flex-col gap-1.5">
        <h3 className="mt-heading-h4 line-clamp-2 text-text-heading" title={a.judul}>
          <Link href={href} className="after:absolute after:inset-0 after:rounded-xl focus-visible:outline-none">
            {a.judul}
          </Link>
        </h3>
        <p className="mt-caption truncate text-text-secondary">
          {a.penyelenggara} · {a.waktu}
        </p>
        <p className="mt-caption flex min-w-0 items-center gap-1 text-text-muted">
          <MapPin size={12} className="shrink-0" aria-hidden />
          <span className="truncate">{a.lokasi}</span>
        </p>
        <div className="mt-1 flex flex-wrap gap-2">
          <Badge nada="neutral">{hargaLabel(a)}</Badge>
          {terdaftar ? (
            <Badge nada="maroon" ikon={CheckCircle2}>
              Sudah kudaftar
            </Badge>
          ) : sisa <= 20 ? (
            <Badge nada="warning" ikon={Users}>
              Sisa {sisa} kursi
            </Badge>
          ) : null}
        </div>
      </div>
      <span aria-hidden className="pointer-events-none absolute inset-0 rounded-xl ring-border-focus ring-offset-2 group-has-[a:focus-visible]:ring-2" />
    </article>
  );
}

export function KartuArtikel({
  a,
  href,
  varian = "kecil",
  prioritas,
}: {
  a: Artikel;
  href: string;
  varian?: "besar" | "kecil" | "grid";
  prioritas?: boolean;
}) {
  if (varian === "besar")
    return (
      <article className="group relative flex min-w-0 flex-col gap-4">
        <Foto rasio="16/9" keterangan={`Foto: ${a.judul}`} prioritas={prioritas} />
        <div className="flex flex-col gap-2">
          <p className="mt-label-m uppercase text-action-accent-subtle-text">
            {a.kategori} · {a.org}
          </p>
          <h3 className="mt-display-m text-text-heading-display">
            <Link href={href} className="after:absolute after:inset-0 hover:underline focus-visible:outline-none">
              {a.judul}
            </Link>
          </h3>
          <p className="mt-body-m line-clamp-3 text-text-secondary">{a.ringkasan}</p>
          <p className="mt-caption text-text-muted">
            {a.penulis} · {tanggalPendek(a.tanggal)} · {a.waktuBaca}
          </p>
        </div>
        <span aria-hidden className="pointer-events-none absolute -inset-2 rounded-xl ring-border-focus group-has-[a:focus-visible]:ring-2" />
      </article>
    );
  if (varian === "grid")
    return (
      <article className="group relative flex min-w-0 flex-col gap-3 rounded-xl border border-border-default bg-bg-surface p-3">
        <Foto rasio="16/9" keterangan={a.kategori} />
        <div className="flex flex-col gap-1.5 px-1 pb-1">
          <p className="mt-label-m uppercase text-action-accent-subtle-text">{a.kategori}</p>
          <h3 className="mt-heading-h4 line-clamp-2 text-text-heading" title={a.judul}>
            <Link href={href} className="after:absolute after:inset-0 focus-visible:outline-none">
              {a.judul}
            </Link>
          </h3>
          <p className="mt-caption truncate text-text-muted">
            {a.org} · {tanggalPendek(a.tanggal)}
          </p>
        </div>
        <span aria-hidden className="pointer-events-none absolute inset-0 rounded-xl ring-border-focus ring-offset-2 group-has-[a:focus-visible]:ring-2" />
      </article>
    );
  return (
    <article className="group relative flex min-w-0 gap-4 border-b border-border-subtle pb-5 last:border-0 last:pb-0">
      <div className="min-w-0 flex-1">
        <p className="mt-label-m uppercase text-action-accent-subtle-text">{a.kategori}</p>
        <h3 className="mt-heading-h4 mt-1 line-clamp-2 text-text-heading" title={a.judul}>
          <Link href={href} className="after:absolute after:inset-0 hover:underline focus-visible:outline-none">
            {a.judul}
          </Link>
        </h3>
        <p className="mt-caption mt-1 truncate text-text-muted">
          {a.org} · {tanggalPendek(a.tanggal)} · {a.waktuBaca}
        </p>
      </div>
      <ArrowUpRight size={18} className="mt-1 shrink-0 text-text-link" aria-hidden />
      <span aria-hidden className="pointer-events-none absolute -inset-2 rounded-lg ring-border-focus group-has-[a:focus-visible]:ring-2" />
    </article>
  );
}

/** Judul bagian dengan eyebrow + tautan (pola SH di Figma). */
export function JudulBagian({
  eyebrow,
  judul,
  tautan,
  id,
}: {
  eyebrow?: string;
  judul: string;
  tautan?: { label: string; href: string };
  id?: string;
}) {
  return (
    <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-2">
      <div className="min-w-0">
        {eyebrow ? <p className="mt-label-m uppercase text-action-accent-subtle-text">{eyebrow}</p> : null}
        <h2 id={id} className="mt-display-m mt-1 text-text-heading-display">
          {judul}
        </h2>
      </div>
      {tautan ? (
        <Link href={tautan.href} className="mt-button-m inline-flex min-h-11 items-center gap-1 text-text-link hover:text-text-link-hover hover:underline">
          {tautan.label}
          <ArrowUpRight size={16} aria-hidden />
        </Link>
      ) : null}
    </div>
  );
}
