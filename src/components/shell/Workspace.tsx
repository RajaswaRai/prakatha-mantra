"use client";

import { createContext, useContext } from "react";
import { useParams, usePathname } from "next/navigation";
import { ExternalLink, Lock } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ChipPeran, LogoOrg } from "@/components/ui/Badge";
import { Breadcrumb, Tab, type ItemTab } from "@/components/ui/Navigasi";
import { EmptyState } from "@/components/ui/Status";
import { usePersona } from "@/lib/persona";
import { cariOrganisasi, type Organisasi } from "@/data/organisasi";
import type { Keanggotaan, Persona } from "@/data/persona";
import { useKeanggotaan } from "@/services/mahasiswa";
import { useAksesOrg, usePendaftar } from "@/services/workspace";
import { IsiHalaman } from "./Mahasiswa";

interface NilaiWorkspace {
  slug: string;
  org: Organisasi;
  persona: Persona;
  keanggotaan: Keanggotaan;
  /** Mode pengurus = tingkat pengurus-inti (Ketua/Wakil/Sekretaris/Bendahara). */
  pengurus: boolean;
  izin: Set<string>;
  namaPeran: string;
  /** Punya izin tertentu (peran di Pengaturan · Peran bisa menambah izin untuk Staf). */
  boleh: (id: string) => boolean;
  base: string;
}

const KonteksWorkspace = createContext<NilaiWorkspace | null>(null);

export function useWorkspace() {
  const k = useContext(KonteksWorkspace);
  if (!k) throw new Error("useWorkspace harus di dalam ShellWorkspace");
  return k;
}

/** Halaman "Kamu tidak punya akses" untuk tab pengurus yang dibuka anggota biasa. */
export function TanpaAkses({ pesan, kembali }: { pesan?: string; kembali?: string }) {
  return (
    <EmptyState
      ikon={Lock}
      judul="Kamu tidak punya akses"
      isi={pesan ?? "Halaman ini hanya untuk pengurus inti. Minta Ketua menambahkan izin untuk peranmu di Pengaturan · Peran."}
      aksi={kembali ? <Button href={kembali} varian="secondary">Kembali ke ringkasan</Button> : undefined}
    />
  );
}

/** Pembatas izin di tingkat halaman. */
export function JagaIzin({ izin, pengurus, children }: { izin?: string; pengurus?: boolean; children: React.ReactNode }) {
  const w = useWorkspace();
  const ok = (pengurus ? w.pengurus : true) && (izin ? w.boleh(izin) : true);
  if (!ok) return <TanpaAkses kembali={w.base} />;
  return <>{children}</>;
}

function tabAktif(pathname: string, base: string) {
  const sisa = pathname.slice(base.length).split("/").filter(Boolean)[0];
  return sisa ?? "ringkasan";
}

function KepalaWorkspace({ w, pathname }: { w: NilaiWorkspace; pathname: string }) {
  const pendaftar = usePendaftar(w.slug);
  const baru = pendaftar.filter((p) => p.status === "menunggu" || p.status === "wawancara").length;
  const b = w.base;
  const tabs: ItemTab[] = w.pengurus
    ? [
        { id: "ringkasan", label: "Ringkasan", href: b },
        { id: "announcements", label: "Pengumuman", href: `${b}/announcements` },
        { id: "agenda", label: "Agenda & acara", href: `${b}/agenda` },
        { id: "members", label: "Anggota", href: `${b}/members`, hitungan: baru ? `${baru} baru` : undefined },
        { id: "finance", label: "Keuangan", href: `${b}/finance` },
        { id: "documents", label: "Dokumen", href: `${b}/documents` },
        // Pengaturan selalu paling akhir (§8.3 — tidak diduplikasi sebagai tombol di header)
        { id: "settings", label: "Pengaturan", href: `${b}/settings/profile` },
      ]
    : [
        { id: "ringkasan", label: "Ringkasan", href: b },
        { id: "announcements", label: "Pengumuman", href: `${b}/announcements` },
        { id: "agenda", label: "Agenda", href: `${b}/agenda` },
        { id: "members", label: "Anggota", href: `${b}/members` },
        { id: "dues", label: "Iuran saya", href: `${b}/dues` },
        { id: "documents", label: "Dokumen", href: `${b}/documents` },
        ...(w.boleh("kas") || w.boleh("verifikasi-iuran") ? [{ id: "finance", label: "Keuangan", href: `${b}/finance` }] : []),
      ];
  return (
    <div className="space-y-4">
      <Breadcrumb item={[{ label: "Organisasi", href: "/dashboard/organization" }, { label: w.org.singkatan }]} />
      <div className="flex flex-col gap-4 rounded-xl border border-border-default bg-bg-surface p-4 md:flex-row md:items-center md:p-5">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <LogoOrg kategori={w.org.kategori} teks={w.org.logo} ukuran="l" />
          <div className="min-w-0">
            <h1 className="mt-heading-h2 text-text-heading">{w.org.nama}</h1>
            <p className="mt-body-s mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-text-secondary">
              <span>{w.org.anggota} anggota</span>
              {w.org.kabinet ? <span className="hidden sm:inline">· {w.org.kabinet}</span> : null}
              <span className="inline-flex items-center gap-1.5">
                · kamu: <ChipPeran nama={w.keanggotaan.jabatan} warna={w.keanggotaan.warnaPeran} />
              </span>
            </p>
          </div>
        </div>
        {/* §8.3: tombol "Pengaturan" duplikat dihapus → "Lihat web organisasi" */}
        <Button
          href={`/organization/${w.slug}`}
          target="_blank"
          rel="noopener"
          varian="secondary"
          ikonKanan={ExternalLink}
          className="self-start md:self-auto"
          aria-label="Lihat web organisasi (tab baru)"
        >
          Lihat web organisasi
        </Button>
      </div>
      <Tab label={`Menu ${w.org.singkatan}`} item={tabs} aktif={tabAktif(pathname, b)} />
    </div>
  );
}

/** Shell workspace organisasi (S08 anggota / S09 pengurus). */
export function ShellWorkspace({ children }: { children: React.ReactNode }) {
  const params = useParams<{ slug: string }>();
  const slug = params.slug;
  const pathname = usePathname() ?? "";
  const { persona } = usePersona();
  const keanggotaan = useKeanggotaan(persona?.id);
  const akses = useAksesOrg(persona?.id, keanggotaan, slug);
  const org = cariOrganisasi(slug);
  const base = `/dashboard/organization/${slug}/menu`;

  if (!org || !persona) {
    return (
      <IsiHalaman>
        <h1 className="sr-only">Organisasi tidak ditemukan</h1>
        <EmptyState judul="Organisasi tidak ditemukan" isi="Periksa kembali tautannya." aksi={<Button href="/dashboard/organization">Lihat organisasi</Button>} />
      </IsiHalaman>
    );
  }
  if (!akses.anggota || !akses.k) {
    return (
      <IsiHalaman>
        <h1 className="sr-only">Dashboard {org.singkatan}</h1>
        <EmptyState
          ikon={Lock}
          judul="Kamu belum menjadi anggota"
          isi={`Dashboard ${org.singkatan} hanya untuk anggota. Ajukan bergabung dari halaman organisasinya.`}
          aksi={<Button href={`/dashboard/organization/${slug}`}>Lihat {org.singkatan}</Button>}
        />
      </IsiHalaman>
    );
  }
  const w: NilaiWorkspace = {
    slug,
    org,
    persona,
    keanggotaan: akses.k,
    pengurus: akses.pengurus,
    izin: akses.izin,
    namaPeran: akses.namaPeran,
    boleh: (id) => akses.izin.has(id),
    base,
  };
  return (
    <KonteksWorkspace.Provider value={w}>
      <IsiHalaman lebar="7xl">
        <KepalaWorkspace w={w} pathname={pathname} />
        <div>{children}</div>
      </IsiHalaman>
    </KonteksWorkspace.Provider>
  );
}
