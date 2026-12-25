"use client";

import Link from "next/link";
import { Suspense, useState } from "react";
import { usePathname } from "next/navigation";
import { Building2, House, LayoutDashboard, Link2, Menu as IkonMenu, Moon, Newspaper, Sun } from "lucide-react";
import { cn } from "@/lib/utils";
import { Button, IconButton } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { Drawer } from "@/components/ui/Modal";
import { Logo } from "@/components/ui/Lainnya";
import { usePersona } from "@/lib/persona";
import { useTema } from "@/lib/tema";

/** Menu tamu: Beranda, Organisasi, Blog — tanpa Acara (PROMPT §1). */
export const MENU_PUBLIK = [
  { href: "/", label: "Beranda", ikon: House },
  { href: "/organization", label: "Organisasi", ikon: Building2 },
  { href: "/blog", label: "Blog", ikon: Newspaper },
] as const;

export function aktifPublik(pathname: string | null, href: string) {
  if (!pathname) return false;
  return href === "/" ? pathname === "/" : pathname === href || pathname.startsWith(href + "/");
}

export function TombolTema({ className }: { className?: string }) {
  const { gelap, alihkan } = useTema();
  return <IconButton ikon={gelap ? Sun : Moon} label={gelap ? "Ganti ke mode terang" : "Ganti ke mode gelap"} onClick={alihkan} className={className} />;
}

function NavbarIsi({ pathname }: { pathname: string | null }) {
  const { persona } = usePersona();
  const [buka, setBuka] = useState(false);
  const masukHref = pathname && pathname !== "/" ? `/login?next=${encodeURIComponent(pathname)}` : "/login";
  return (
    <header className="sticky top-0 z-30 border-b border-border-subtle bg-bg-surface/95 backdrop-blur supports-[backdrop-filter]:bg-bg-surface/85">
      <div className="mx-auto flex h-15 max-w-[1440px] items-center gap-4 px-4 md:h-18 md:px-8 xl:px-20">
        <Logo className="md:hidden" sub={false} ukuran={28} />
        <Logo className="hidden md:flex" />
        <nav aria-label="Menu utama" className="mx-auto hidden h-full items-stretch gap-8 md:flex">
          {MENU_PUBLIK.map((m) => {
            const on = aktifPublik(pathname, m.href);
            return (
              <Link
                key={m.href}
                href={m.href}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "mt-body-m-strong relative flex items-center rounded-sm px-1 transition-colors",
                  on ? "text-text-heading" : "text-text-secondary hover:text-text-primary",
                )}
              >
                {m.label}
                {/* Penanda aktif maroon = lokasi (bukan tombol) */}
                <span aria-hidden className={cn("absolute inset-x-0 bottom-0 mx-auto h-[3px] w-7 rounded-full", on ? "bg-action-accent" : "bg-transparent")} />
              </Link>
            );
          })}
        </nav>
        <div className="ml-auto flex items-center gap-1 md:ml-0 md:gap-2">
          <TombolTema />
          {persona ? (
            <>
              <Button href="/dashboard" ukuran="s" ikonKiri={LayoutDashboard} className="hidden md:inline-flex">
                Buka dashboard
              </Button>
              <Link href="/dashboard" aria-label={`Dashboard ${persona.nama}`} className="inline-flex size-11 items-center justify-center rounded-full md:hidden">
                <Avatar nama={persona.nama} ukuran="s" />
              </Link>
            </>
          ) : (
            <>
              <Button href={masukHref} varian="link" className="hidden md:inline-flex">
                Masuk
              </Button>
              <Button href="/register" className="hidden md:inline-flex">
                Buat akun
              </Button>
              <Button href={masukHref} varian="ghost" ukuran="s" className="md:hidden">
                Masuk
              </Button>
            </>
          )}
          <IconButton ikon={IkonMenu} label="Buka menu" onClick={() => setBuka(true)} className="md:hidden" aria-expanded={buka} />
        </div>
      </div>
      <Drawer buka={buka} onTutup={() => setBuka(false)} judul="Menu" sisi="kanan" labelTersembunyi>
        <nav aria-label="Menu utama (HP)" className="flex flex-col gap-1">
          {MENU_PUBLIK.map((m) => {
            const on = aktifPublik(pathname, m.href);
            const I = m.ikon;
            return (
              <Link
                key={m.href}
                href={m.href}
                onClick={() => setBuka(false)}
                aria-current={on ? "page" : undefined}
                className={cn(
                  "mt-body-m-strong flex min-h-12 items-center gap-3 rounded-md px-3",
                  on ? "bg-action-accent-subtle text-action-accent-subtle-text" : "text-text-primary hover:bg-bg-hover",
                )}
              >
                <I size={20} aria-hidden className={on ? undefined : "text-text-secondary"} />
                {m.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-6 flex flex-col gap-2">
          {persona ? (
            <Button href="/dashboard" penuh ikonKiri={LayoutDashboard} onClick={() => setBuka(false)}>
              Buka dashboard
            </Button>
          ) : (
            <>
              <Button href={masukHref} varian="secondary" penuh onClick={() => setBuka(false)}>
                Masuk
              </Button>
              <Button href="/register" penuh onClick={() => setBuka(false)}>
                Buat akun mahasiswa
              </Button>
            </>
          )}
        </div>
      </Drawer>
    </header>
  );
}

function NavbarAktif() {
  return <NavbarIsi pathname={usePathname()} />;
}

/** Navbar publik. Pathname dibaca di dalam Suspense agar rute dinamis tetap bisa diprerender. */
export function NavbarPublik() {
  return (
    <Suspense fallback={<NavbarIsi pathname={null} />}>
      <NavbarAktif />
    </Suspense>
  );
}

export function Footer() {
  const kolom: [string, { label: string; href?: string }[]][] = [
    ["Jelajahi", [{ label: "Organisasi", href: "/organization" }, { label: "Blog", href: "/blog" }]],
    [
      "Untuk pengurus",
      [
        { label: "Masuk sebagai pengurus", href: "/login" },
        { label: "Ajukan organisasi baru", href: "/login?next=%2Fdashboard%2Fcreate-organization" },
      ],
    ],
    ["Bantuan", [{ label: "kemahasiswaan@contoh.ac.id" }, { label: "(021) 555-0142" }, { label: "Kebijakan privasi (UU PDP)" }]],
  ];
  return (
    <footer className="bg-bg-footer text-text-inverse">
      <div className="mx-auto max-w-[1440px] px-4 pb-6 pt-8 md:px-8 md:pb-8 md:pt-14 xl:px-20">
        <div className="grid gap-7 md:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,1fr))] md:gap-10 xl:gap-20">
          <div className="space-y-3">
            <span className="flex items-center gap-2.5">
              <span aria-hidden className="inline-flex size-8 items-center justify-center rounded-[9px] bg-text-inverse text-bg-footer">
                <Link2 size={18} strokeWidth={2.4} />
              </span>
              <span className="mt-heading-h4 text-text-inverse">Mantra</span>
            </span>
            <p className="mt-body-s max-w-sm text-text-inverse">
              Platform resmi organisasi kemahasiswaan Universitas Nusantara. Dikelola Pusat Kemahasiswaan, Gedung Rektorat lt. 2.
            </p>
          </div>
          {kolom.map(([judul, isi]) => (
            <div key={judul} className="space-y-2.5">
              <h2 className="mt-label-m text-text-on-footer-muted">{judul}</h2>
              <ul className="space-y-2">
                {isi.map((it) => (
                  <li key={it.label} className="mt-body-s break-words">
                    {it.href ? (
                      <Link href={it.href} className="rounded-sm text-text-inverse underline-offset-4 hover:underline">
                        {it.label}
                      </Link>
                    ) : (
                      <span className="text-text-inverse">{it.label}</span>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-8 border-t border-border-footer pt-5">
          <p className="mt-caption text-text-on-footer-muted">© 2026 Pusat Kemahasiswaan Universitas Nusantara. Hak cipta dilindungi.</p>
        </div>
      </div>
    </footer>
  );
}

export function ShellPublik({ children }: { children: React.ReactNode }) {
  return (
    <div className="flex min-h-dvh flex-col">
      <NavbarPublik />
      <main id="konten-utama" className="flex-1">
        {children}
      </main>
      <Footer />
    </div>
  );
}
