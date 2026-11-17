"use client";

import Link from "next/link";
import { Suspense, useEffect, useRef, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  Building2,
  CalendarDays,
  ChevronDown,
  House,
  LogOut,
  Monitor,
  Moon,
  Newspaper,
  PanelLeftOpen,
  Plus,
  Sun,
  UserRoundCog,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { IconButton } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { LogoOrg } from "@/components/ui/Badge";
import { Search } from "@/components/ui/Form";
import { Drawer } from "@/components/ui/Modal";
import { Segmented } from "@/components/ui/Navigasi";
import { Tooltip } from "@/components/ui/Menu";
import { Skeleton } from "@/components/ui/Status";
import { Logo } from "@/components/ui/Lainnya";
import { usePersona } from "@/lib/persona";
import { useTema, type PreferensiTema } from "@/lib/tema";
import { cariOrganisasi } from "@/data/organisasi";
import type { Persona } from "@/data/persona";
import { useKeanggotaan, useNotifikasi } from "@/services/mahasiswa";
import { PanelNotifikasi } from "./PanelNotifikasi";

/** Menu mahasiswa: Beranda, Organisasi, Acara, Blog (PROMPT §5). */
const MENU = [
  { href: "/dashboard", label: "Beranda", ikon: House },
  { href: "/dashboard/organization", label: "Organisasi", ikon: Building2 },
  { href: "/dashboard/events", label: "Acara", ikon: CalendarDays },
  { href: "/dashboard/blog", label: "Blog", ikon: Newspaper },
] as const;

function aktifMenu(pathname: string, href: string) {
  if (href === "/dashboard") return pathname === "/dashboard" || pathname === "/dashboard/notifications";
  if (href === "/dashboard/organization") return pathname.startsWith("/dashboard/organization") || pathname.startsWith("/dashboard/create-organization");
  return pathname === href || pathname.startsWith(href + "/");
}

/* ---------- Popover sederhana (klik luar / Esc menutup) ---------- */

function usePopover() {
  const [buka, setBuka] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!buka) return;
    const luar = (e: MouseEvent) => {
      if (ref.current && !ref.current.contains(e.target as Node)) setBuka(false);
    };
    const esc = (e: KeyboardEvent) => {
      if (e.key === "Escape") setBuka(false);
    };
    document.addEventListener("mousedown", luar);
    document.addEventListener("keydown", esc);
    return () => {
      document.removeEventListener("mousedown", luar);
      document.removeEventListener("keydown", esc);
    };
  }, [buka]);
  return { buka, setBuka, ref };
}

const kelasPopover =
  "anim-muncul absolute right-0 top-full z-40 mt-2 overflow-hidden rounded-xl border border-border-default bg-bg-surface-raised shadow-lg";

/* ---------- Sidebar ---------- */

function OrganisasiSaya({ persona, rail, onPilih }: { persona: Persona; rail?: boolean; onPilih?: () => void }) {
  const keanggotaan = useKeanggotaan(persona.id);
  const pathname = usePathname() ?? "";
  return (
    <div className={cn("mt-5", rail && "flex flex-col items-center")}>
      <p className={cn("mt-label-s px-3 pb-2 uppercase tracking-wide text-text-muted", rail && "sr-only")}>Organisasi saya</p>
      <ul className={cn("flex flex-col gap-0.5", rail && "items-center gap-2")}>
        {keanggotaan.map((k) => {
          const o = cariOrganisasi(k.orgSlug);
          if (!o) return null;
          const href = `/dashboard/organization/${o.slug}/menu`;
          const on = pathname.startsWith(href);
          const isi = (
            <Link
              href={href}
              onClick={onPilih}
              aria-current={on ? "page" : undefined}
              aria-label={rail ? `${o.singkatan} · ${k.jabatan}` : undefined}
              className={cn(
                "flex items-center gap-2.5 rounded-md transition-colors hover:bg-bg-hover",
                rail ? "size-11 justify-center" : "min-h-11 px-3 py-1.5",
                on && "bg-bg-hover",
              )}
            >
              <LogoOrg kategori={o.kategori} teks={o.logo} ukuran="s" className="size-7" />
              {!rail ? (
                <>
                  <span className="mt-body-s-strong min-w-0 flex-1 truncate text-text-primary">{o.singkatan}</span>
                  <span className="mt-caption max-w-24 truncate text-text-muted">{k.jabatan}</span>
                </>
              ) : null}
            </Link>
          );
          return <li key={o.slug}>{rail ? <Tooltip teks={`${o.singkatan} · ${k.jabatan}`}>{isi}</Tooltip> : isi}</li>;
        })}
      </ul>
      {!keanggotaan.length && !rail ? (
        <p className="mt-caption px-3 pb-2 text-text-muted">Belum ada organisasi. Ajukan bergabung dari halaman Organisasi.</p>
      ) : null}
      {rail ? (
        <Tooltip teks="Ajukan organisasi baru">
          <Link
            href="/dashboard/create-organization"
            aria-label="Ajukan organisasi baru"
            className="mt-2 inline-flex size-11 items-center justify-center rounded-md hover:bg-bg-hover"
          >
            <span className="inline-flex size-7 items-center justify-center rounded-md border border-dashed border-border-strong text-text-link">
              <Plus size={16} aria-hidden />
            </span>
          </Link>
        </Tooltip>
      ) : (
        <Link
          href="/dashboard/create-organization"
          onClick={onPilih}
          className="mt-body-s-strong mt-0.5 flex min-h-11 items-center gap-2.5 rounded-md px-3 text-text-link hover:bg-bg-hover"
        >
          <span className="inline-flex size-7 items-center justify-center rounded-md border border-dashed border-border-strong">
            <Plus size={16} aria-hidden />
          </span>
          Ajukan organisasi baru
        </Link>
      )}
    </div>
  );
}

function MenuSidebar({ rail, onPilih }: { rail?: boolean; onPilih?: () => void }) {
  const pathname = usePathname() ?? "";
  return (
    <nav aria-label="Menu mahasiswa">
      <ul className={cn("flex flex-col gap-1", rail && "items-center")}>
        {MENU.map((m) => {
          const on = aktifMenu(pathname, m.href);
          const I = m.ikon;
          const tautan = (
            <Link
              href={m.href}
              onClick={onPilih}
              aria-current={on ? "page" : undefined}
              aria-label={rail ? m.label : undefined}
              className={cn(
                "mt-body-m-strong relative flex items-center gap-3 rounded-md transition-colors",
                rail ? "size-11 justify-center" : "min-h-11 px-3",
                on ? "bg-action-primary-subtle text-action-primary-subtle-text" : "text-text-secondary hover:bg-bg-hover hover:text-text-primary",
              )}
            >
              {on ? <span aria-hidden className="absolute left-0 top-1/2 h-5 w-[3px] -translate-y-1/2 rounded-full bg-action-accent" /> : null}
              <I size={20} aria-hidden />
              {!rail ? m.label : null}
            </Link>
          );
          return <li key={m.href}>{rail ? <Tooltip teks={m.label}>{tautan}</Tooltip> : tautan}</li>;
        })}
      </ul>
    </nav>
  );
}

function ProfilSidebar({ persona }: { persona: Persona }) {
  return (
    <div className="mt-auto flex items-center gap-2.5 border-t border-border-subtle px-2 pt-3">
      <Avatar nama={persona.nama} />
      <div className="min-w-0 flex-1">
        <p className="mt-body-s-strong truncate text-text-primary">{persona.nama}</p>
        <p className="mt-caption truncate text-text-muted">
          NIM {persona.nim} · TI {persona.angkatan}
        </p>
      </div>
    </div>
  );
}

function Sidebar({ persona }: { persona: Persona }) {
  const [buka, setBuka] = useState(false);
  return (
    <>
      {/* Desktop ≥1280: sidebar penuh 248px. Tablet 768–1279: rail 72px + tooltip. */}
      <aside
        aria-label="Navigasi samping"
        className="sticky top-0 hidden h-dvh shrink-0 flex-col border-r border-border-subtle bg-bg-surface py-5 md:flex md:w-[72px] md:px-3 xl:w-[248px] xl:px-4"
      >
        <div className="hidden xl:flex xl:flex-col xl:flex-1 xl:min-h-0">
          <div className="px-2 pb-5">
            <Logo href="/dashboard" />
          </div>
          <div className="scroll-tipis -mx-1 min-h-0 flex-1 overflow-y-auto px-1">
            <MenuSidebar />
            <OrganisasiSaya persona={persona} />
          </div>
          <ProfilSidebar persona={persona} />
        </div>
        <div className="flex flex-1 flex-col items-center xl:hidden">
          <Tooltip teks="Beranda Mantra">
            <Logo href="/dashboard" sub={false} className="mb-4 [&>span:last-child]:sr-only" />
          </Tooltip>
          <MenuSidebar rail />
          <OrganisasiSaya persona={persona} rail />
          <div className="mt-auto">
            <Tooltip teks="Buka menu lengkap">
              <IconButton ikon={PanelLeftOpen} label="Buka menu lengkap" onClick={() => setBuka(true)} />
            </Tooltip>
          </div>
        </div>
      </aside>
      <Drawer buka={buka} onTutup={() => setBuka(false)} judul="Menu Mantra" sisi="kiri">
        <MenuSidebar onPilih={() => setBuka(false)} />
        <OrganisasiSaya persona={persona} onPilih={() => setBuka(false)} />
        <div className="mt-6">
          <ProfilSidebar persona={persona} />
        </div>
      </Drawer>
    </>
  );
}

/* ---------- Topbar ---------- */

const OPSI_TEMA: { nilai: PreferensiTema; label: string; ikon: typeof Sun }[] = [
  { nilai: "terang", label: "Terang", ikon: Sun },
  { nilai: "gelap", label: "Gelap", ikon: Moon },
  { nilai: "sistem", label: "Sistem", ikon: Monitor },
];

function MenuProfil({ persona, ringkas }: { persona: Persona; ringkas?: boolean }) {
  const { buka, setBuka, ref } = usePopover();
  const { preferensi, aturPreferensi } = useTema();
  const { keluar } = usePersona();
  const router = useRouter();
  return (
    <div ref={ref} className="relative">
      <button
        type="button"
        aria-haspopup="true"
        aria-expanded={buka}
        aria-label={`Menu akun ${persona.nama}`}
        onClick={() => setBuka((b) => !b)}
        className="flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-md px-1 hover:bg-bg-hover md:min-h-10 md:min-w-0 md:px-2"
      >
        <Avatar nama={persona.nama} ukuran={ringkas ? "s" : "m"} />
        {!ringkas ? (
          <>
            <span className="mt-body-s-strong hidden text-text-primary lg:inline">{persona.namaDepan}</span>
            <ChevronDown size={16} className="hidden text-text-muted lg:inline" aria-hidden />
          </>
        ) : null}
      </button>
      {buka ? (
        <div data-surface="raised" className={cn(kelasPopover, "w-[min(300px,calc(100vw-2rem))] p-2")}>
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar nama={persona.nama} />
            <div className="min-w-0">
              <p className="mt-body-s-strong truncate text-text-primary">{persona.nama}</p>
              <p className="mt-caption truncate text-text-muted">{persona.email}</p>
            </div>
          </div>
          <div className="border-t border-border-subtle px-2 py-3">
            <p className="mt-label-s mb-2 text-text-muted">Tampilan</p>
            <Segmented label="Tema tampilan" nilai={preferensi} onUbah={aturPreferensi} opsi={OPSI_TEMA} className="w-full" />
          </div>
          <div className="flex flex-col border-t border-border-subtle pt-1">
            <Link
              href="/login"
              onClick={() => setBuka(false)}
              className="mt-body-s flex min-h-11 items-center gap-2.5 rounded-md px-2 text-text-primary hover:bg-bg-hover md:min-h-9"
            >
              <UserRoundCog size={16} aria-hidden className="text-text-secondary" /> Ganti persona demo
            </Link>
            <button
              type="button"
              onClick={() => {
                setBuka(false);
                keluar();
                router.push("/");
              }}
              className="mt-body-s flex min-h-11 items-center gap-2.5 rounded-md px-2 text-left text-status-danger-text hover:bg-bg-hover md:min-h-9"
            >
              <LogOut size={16} aria-hidden /> Keluar
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function TombolNotifikasi({ persona }: { persona: Persona }) {
  const { buka, setBuka, ref } = usePopover();
  const { belum } = useNotifikasi(persona.id);
  const label = belum ? `Notifikasi, ${belum} belum dibaca` : "Notifikasi";
  return (
    <div ref={ref} className="relative">
      {/* HP: langsung ke halaman notifikasi; tablet/desktop: dropdown */}
      <IconButton ikon={Bell} label={label} titik={belum > 0} href="/dashboard/notifications" className="md:hidden" />
      <IconButton ikon={Bell} label={label} titik={belum > 0} onClick={() => setBuka((b) => !b)} aria-expanded={buka} className="hidden md:inline-flex" />
      {buka ? (
        <div data-surface="raised" className={cn(kelasPopover, "hidden w-[400px] md:block")}>
          <PanelNotifikasi persona={persona.id} onTutup={() => setBuka(false)} />
        </div>
      ) : null}
    </div>
  );
}

function CariGlobal() {
  const [q, setQ] = useState("");
  const router = useRouter();
  return (
    <form
      onSubmit={(e) => {
        e.preventDefault();
        router.push(q.trim() ? `/dashboard/organization?q=${encodeURIComponent(q.trim())}` : "/dashboard/organization");
      }}
      className="w-full max-w-md"
    >
      <Search nilai={q} onUbah={setQ} label="Cari organisasi" placeholder="Cari organisasi…" />
    </form>
  );
}

function Topbar({ persona }: { persona: Persona }) {
  return (
    <>
      {/* HP < 768: logo + notifikasi + avatar */}
      <header className="sticky top-0 z-30 flex h-15 items-center gap-2 border-b border-border-subtle bg-bg-surface px-4 md:hidden">
        <Logo href="/dashboard" sub={false} ukuran={28} />
        <div className="ml-auto flex items-center gap-1">
          <TombolNotifikasi persona={persona} />
          <MenuProfil persona={persona} ringkas />
        </div>
      </header>
      {/* Tablet/desktop */}
      <header className="sticky top-0 z-30 hidden h-16 items-center gap-4 border-b border-border-subtle bg-bg-surface px-6 md:flex xl:px-10">
        <CariGlobal />
        <div className="ml-auto flex items-center gap-2">
          <TombolNotifikasi persona={persona} />
          <MenuProfil persona={persona} />
        </div>
      </header>
    </>
  );
}

/* ---------- Tab bar HP ---------- */

function TabBar() {
  const pathname = usePathname() ?? "";
  return (
    <nav
      aria-label="Menu mahasiswa (HP)"
      className="pb-aman fixed inset-x-0 bottom-0 z-30 border-t border-border-default bg-bg-surface px-2 pt-1.5 md:hidden"
    >
      <ul className="grid grid-cols-4">
        {MENU.map((m) => {
          const on = aktifMenu(pathname, m.href);
          const I = m.ikon;
          return (
            <li key={m.href}>
              <Link
                href={m.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "mt-label-s flex min-h-12 flex-col items-center gap-1 pb-1.5",
                  on ? "text-action-primary-subtle-text" : "text-text-secondary",
                )}
              >
                <span aria-hidden className={cn("h-[3px] w-7 rounded-full", on ? "bg-action-accent" : "bg-transparent")} />
                <I size={22} aria-hidden />
                {m.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}

/* ---------- Kerangka ---------- */

function KerangkaMuat() {
  return (
    <div className="min-h-dvh bg-bg-page-alt md:flex" aria-busy="true">
      <div className="hidden h-dvh shrink-0 border-r border-border-subtle bg-bg-surface md:block md:w-[72px] xl:w-[248px]" />
      <div className="min-w-0 flex-1">
        <div className="h-15 border-b border-border-subtle bg-bg-surface md:h-16" />
        <main id="konten-utama" className="mx-auto max-w-6xl space-y-4 px-4 py-6 md:px-6 xl:px-10">
          <span className="sr-only">Memuat dashboard…</span>
          <Skeleton className="h-8 w-56" />
          <Skeleton className="h-28 w-full" />
          <Skeleton className="h-48 w-full" />
        </main>
      </div>
    </div>
  );
}

function ShellAktif({ children }: { children: React.ReactNode }) {
  const { siap, persona } = usePersona();
  const pathname = usePathname() ?? "/dashboard";
  const router = useRouter();
  useEffect(() => {
    if (siap && !persona) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
  }, [siap, persona, pathname, router]);
  if (!siap || !persona) return <KerangkaMuat />;
  return (
    <div className="min-h-dvh bg-bg-page-alt md:flex">
      <Sidebar persona={persona} />
      <div className="flex min-w-0 flex-1 flex-col">
        <Topbar persona={persona} />
        <main id="konten-utama" className="flex-1 pb-24 md:pb-0">
          {children}
        </main>
      </div>
      <TabBar />
    </div>
  );
}

/** Shell dashboard mahasiswa: guard persona → /login?next=, sidebar/rail, topbar, tab bar HP. */
export function ShellMahasiswa({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<KerangkaMuat />}>
      <ShellAktif>{children}</ShellAktif>
    </Suspense>
  );
}

/** Kepala halaman dashboard: satu h1 per halaman. */
export function KepalaHalaman({
  judul,
  deskripsi,
  aksi,
  atas,
  className,
}: {
  judul: string;
  deskripsi?: React.ReactNode;
  aksi?: React.ReactNode;
  atas?: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={cn("space-y-3", className)}>
      {atas}
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h1 className="mt-heading-h1 text-text-heading">{judul}</h1>
          {deskripsi ? <p className="mt-body-m mt-1 text-text-secondary">{deskripsi}</p> : null}
        </div>
        {aksi ? <div className="flex flex-wrap gap-2">{aksi}</div> : null}
      </div>
    </div>
  );
}

/** Pembungkus isi halaman dashboard: lebar maksimum + gutter responsif. */
export function IsiHalaman({ children, className, lebar = "6xl" }: { children: React.ReactNode; className?: string; lebar?: "4xl" | "5xl" | "6xl" | "7xl" }) {
  const maks = { "4xl": "max-w-4xl", "5xl": "max-w-5xl", "6xl": "max-w-6xl", "7xl": "max-w-7xl" }[lebar];
  return <div className={cn("mx-auto w-full space-y-6 px-4 py-5 md:px-6 md:py-6 xl:px-10 xl:py-8", maks, className)}>{children}</div>;
}
