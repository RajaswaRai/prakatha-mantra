import {
  AlertCircle,
  Ban,
  CheckCircle2,
  CircleDashed,
  Clock,
  Eye,
  EyeOff,
  Globe,
  Lock,
  Users,
  XCircle,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { KATEGORI_NAMA, type Kategori } from "@/data/organisasi";

export type Nada = "success" | "warning" | "danger" | "info" | "neutral" | "brand" | "accent" | "maroon";

const NADA: Record<Nada, string> = {
  success: "bg-status-success-bg text-status-success-text border-status-success-border",
  warning: "bg-status-warning-bg text-status-warning-text border-status-warning-border",
  danger: "bg-status-danger-bg text-status-danger-text border-status-danger-border",
  info: "bg-status-info-bg text-status-info-text border-status-info-border",
  neutral: "bg-status-neutral-bg text-status-neutral-text border-status-neutral-border",
  brand: "bg-status-brand-bg text-status-brand-text border-status-brand-border",
  /** status/accent (oranye) — hanya untuk tenggat/urgensi. */
  accent: "bg-status-accent-bg text-status-accent-text border-status-accent-border",
  /** maroon lembut — penanda sorotan, bukan tombol. */
  maroon: "bg-action-accent-subtle text-action-accent-subtle-text border-action-accent-subtle",
};

const kelasDasar = "mt-label-m inline-flex max-w-full shrink-0 items-center gap-1 whitespace-nowrap rounded-full border px-2 py-0.5";

export function Badge({
  nada = "neutral",
  ikon: Ikon,
  children,
  className,
}: {
  nada?: Nada;
  ikon?: LucideIcon;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <span className={cn(kelasDasar, NADA[nada], className)}>
      {Ikon ? <Ikon size={12} aria-hidden /> : null}
      <span className="truncate">{children}</span>
    </span>
  );
}

/* ---- BadgeStatus: status domain selalu lewat token --mt-domain-* (§3.1) ---- */

interface DefStatus {
  label: string;
  kelas: string;
  ikon: LucideIcon;
}

const d = (label: string, kelas: string, ikon: LucideIcon): DefStatus => ({ label, kelas, ikon });

export const STATUS_DOMAIN = {
  keanggotaan: {
    aktif: d("Aktif", "bg-domain-keanggotaan-aktif-bg text-domain-keanggotaan-aktif-text border-domain-keanggotaan-aktif-border", CheckCircle2),
    nonaktif: d("Nonaktif", "bg-domain-keanggotaan-nonaktif-bg text-domain-keanggotaan-nonaktif-text border-domain-keanggotaan-nonaktif-border", CircleDashed),
    alumni: d("Alumni", "bg-domain-keanggotaan-alumni-bg text-domain-keanggotaan-alumni-text border-domain-keanggotaan-alumni-border", Users),
    menunggu: d("Menunggu", "bg-domain-keanggotaan-menunggu-bg text-domain-keanggotaan-menunggu-text border-domain-keanggotaan-menunggu-border", Clock),
  },
  iuran: {
    lunas: d("Lunas", "bg-domain-iuran-lunas-bg text-domain-iuran-lunas-text border-domain-iuran-lunas-border", CheckCircle2),
    belum: d("Belum bayar", "bg-domain-iuran-belum-bg text-domain-iuran-belum-text border-domain-iuran-belum-border", AlertCircle),
    sebagian: d("Sebagian", "bg-domain-iuran-sebagian-bg text-domain-iuran-sebagian-text border-domain-iuran-sebagian-border", CircleDashed),
    "menunggu-verifikasi": d("Menunggu verifikasi", "bg-domain-iuran-menunggu-verifikasi-bg text-domain-iuran-menunggu-verifikasi-text border-domain-iuran-menunggu-verifikasi-border", Clock),
    ditolak: d("Bukti ditolak", "bg-domain-iuran-ditolak-bg text-domain-iuran-ditolak-text border-domain-iuran-ditolak-border", XCircle),
  },
  dokumen: {
    privat: d("Privat", "bg-domain-dokumen-privat-bg text-domain-dokumen-privat-text border-domain-dokumen-privat-border", Lock),
    internal: d("Internal", "bg-domain-dokumen-internal-bg text-domain-dokumen-internal-text border-domain-dokumen-internal-border", Users),
    publik: d("Publik", "bg-domain-dokumen-publik-bg text-domain-dokumen-publik-text border-domain-dokumen-publik-border", Globe),
  },
  "visibilitas-acara": {
    publik: d("Publik", "bg-domain-visibilitas-acara-publik-bg text-domain-visibilitas-acara-publik-text border-domain-visibilitas-acara-publik-border", Eye),
    internal: d("Internal", "bg-domain-visibilitas-acara-internal-bg text-domain-visibilitas-acara-internal-text border-domain-visibilitas-acara-internal-border", EyeOff),
  },
  "waktu-acara": {
    "akan-datang": d("Akan datang", "bg-domain-waktu-acara-akan-datang-bg text-domain-waktu-acara-akan-datang-text border-domain-waktu-acara-akan-datang-border", Clock),
    berlangsung: d("Berlangsung", "bg-domain-waktu-acara-berlangsung-bg text-domain-waktu-acara-berlangsung-text border-domain-waktu-acara-berlangsung-border", CheckCircle2),
    selesai: d("Selesai", "bg-domain-waktu-acara-selesai-bg text-domain-waktu-acara-selesai-text border-domain-waktu-acara-selesai-border", CheckCircle2),
    dibatalkan: d("Dibatalkan", "bg-domain-waktu-acara-dibatalkan-bg text-domain-waktu-acara-dibatalkan-text border-domain-waktu-acara-dibatalkan-border", Ban),
  },
  rsvp: {
    terdaftar: d("Terdaftar", "bg-domain-rsvp-terdaftar-bg text-domain-rsvp-terdaftar-text border-domain-rsvp-terdaftar-border", CheckCircle2),
    hadir: d("Hadir", "bg-domain-rsvp-hadir-bg text-domain-rsvp-hadir-text border-domain-rsvp-hadir-border", CheckCircle2),
    "tidak-hadir": d("Tidak hadir", "bg-domain-rsvp-tidak-hadir-bg text-domain-rsvp-tidak-hadir-text border-domain-rsvp-tidak-hadir-border", XCircle),
    ragu: d("Belum pasti", "bg-domain-rsvp-ragu-bg text-domain-rsvp-ragu-text border-domain-rsvp-ragu-border", CircleDashed),
  },
  artikel: {
    draft: d("Draf", "bg-domain-artikel-draft-bg text-domain-artikel-draft-text border-domain-artikel-draft-border", CircleDashed),
    review: d("Ditinjau", "bg-domain-artikel-review-bg text-domain-artikel-review-text border-domain-artikel-review-border", Clock),
    terjadwal: d("Terjadwal", "bg-domain-artikel-terjadwal-bg text-domain-artikel-terjadwal-text border-domain-artikel-terjadwal-border", Clock),
    terbit: d("Terbit", "bg-domain-artikel-terbit-bg text-domain-artikel-terbit-text border-domain-artikel-terbit-border", CheckCircle2),
  },
  "pengajuan-organisasi": {
    diajukan: d("Diajukan", "bg-domain-pengajuan-organisasi-diajukan-bg text-domain-pengajuan-organisasi-diajukan-text border-domain-pengajuan-organisasi-diajukan-border", Clock),
    revisi: d("Perlu revisi", "bg-domain-pengajuan-organisasi-revisi-bg text-domain-pengajuan-organisasi-revisi-text border-domain-pengajuan-organisasi-revisi-border", AlertCircle),
    disetujui: d("Disetujui", "bg-domain-pengajuan-organisasi-disetujui-bg text-domain-pengajuan-organisasi-disetujui-text border-domain-pengajuan-organisasi-disetujui-border", CheckCircle2),
    ditolak: d("Ditolak", "bg-domain-pengajuan-organisasi-ditolak-bg text-domain-pengajuan-organisasi-ditolak-text border-domain-pengajuan-organisasi-ditolak-border", XCircle),
  },
  transaksi: {
    pemasukan: d("Pemasukan", "bg-domain-transaksi-pemasukan-bg text-domain-transaksi-pemasukan-text border-domain-transaksi-pemasukan-border", CheckCircle2),
    pengeluaran: d("Pengeluaran", "bg-domain-transaksi-pengeluaran-bg text-domain-transaksi-pengeluaran-text border-domain-transaksi-pengeluaran-border", AlertCircle),
    dibatalkan: d("Dibatalkan", "bg-domain-transaksi-dibatalkan-bg text-domain-transaksi-dibatalkan-text border-domain-transaksi-dibatalkan-border", Ban),
  },
} as const;

type Domain = typeof STATUS_DOMAIN;
export type GrupStatus = keyof Domain;

export function BadgeStatus<G extends GrupStatus>({
  grup,
  status,
  label,
  className,
}: {
  grup: G;
  status: keyof Domain[G];
  label?: string;
  className?: string;
}) {
  const def = STATUS_DOMAIN[grup][status] as DefStatus | undefined;
  if (!def) return null;
  const Ikon = def.ikon;
  return (
    <span className={cn(kelasDasar, def.kelas, className)}>
      <Ikon size={12} aria-hidden />
      <span className="truncate">{label ?? def.label}</span>
    </span>
  );
}

/* ---- Kategori organisasi (token kategori/*) ---- */

export const KELAS_KATEGORI: Record<Kategori, { tag: string; titik: string; logo: string }> = {
  seni: { tag: "bg-kategori-seni-bg text-kategori-seni-text", titik: "bg-kategori-seni-dot", logo: "bg-kategori-seni-bg text-kategori-seni-text" },
  olahraga: { tag: "bg-kategori-olahraga-bg text-kategori-olahraga-text", titik: "bg-kategori-olahraga-dot", logo: "bg-kategori-olahraga-bg text-kategori-olahraga-text" },
  akademik: { tag: "bg-kategori-akademik-bg text-kategori-akademik-text", titik: "bg-kategori-akademik-dot", logo: "bg-kategori-akademik-bg text-kategori-akademik-text" },
  keagamaan: { tag: "bg-kategori-keagamaan-bg text-kategori-keagamaan-text", titik: "bg-kategori-keagamaan-dot", logo: "bg-kategori-keagamaan-bg text-kategori-keagamaan-text" },
  sosial: { tag: "bg-kategori-sosial-bg text-kategori-sosial-text", titik: "bg-kategori-sosial-dot", logo: "bg-kategori-sosial-bg text-kategori-sosial-text" },
  teknologi: { tag: "bg-kategori-teknologi-bg text-kategori-teknologi-text", titik: "bg-kategori-teknologi-dot", logo: "bg-kategori-teknologi-bg text-kategori-teknologi-text" },
  kewirausahaan: { tag: "bg-kategori-kewirausahaan-bg text-kategori-kewirausahaan-text", titik: "bg-kategori-kewirausahaan-dot", logo: "bg-kategori-kewirausahaan-bg text-kategori-kewirausahaan-text" },
  himpunan: { tag: "bg-kategori-himpunan-bg text-kategori-himpunan-text", titik: "bg-kategori-himpunan-dot", logo: "bg-kategori-himpunan-bg text-kategori-himpunan-text" },
};

export function TagKategori({ kategori, className }: { kategori: Kategori; className?: string }) {
  return (
    <span className={cn("mt-label-m inline-flex shrink-0 items-center gap-1.5 rounded-full px-2 py-0.5", KELAS_KATEGORI[kategori].tag, className)}>
      <span className={cn("size-1.5 rounded-full", KELAS_KATEGORI[kategori].titik)} aria-hidden />
      {KATEGORI_NAMA[kategori]}
    </span>
  );
}

/** Logo organisasi (singkatan di kotak berwarna kategori). */
export function LogoOrg({
  kategori,
  teks,
  ukuran = "m",
  className,
}: {
  kategori: Kategori;
  teks: string;
  ukuran?: "s" | "m" | "l" | "xl";
  className?: string;
}) {
  const u = {
    s: "size-8 rounded-md text-[11px]",
    m: "size-11 rounded-lg text-xs",
    l: "size-14 rounded-xl text-sm",
    xl: "size-20 rounded-2xl text-lg",
  }[ukuran];
  return (
    <span
      aria-hidden
      className={cn("inline-flex shrink-0 items-center justify-center font-bold tracking-tight", u, KELAS_KATEGORI[kategori].logo, className)}
    >
      {teks}
    </span>
  );
}

/* ---- Chip peran (warna peran = chart/seri-n, ala Discord) ---- */

const WARNA_PERAN = [
  "bg-border-strong",
  "bg-chart-seri-1",
  "bg-chart-seri-2",
  "bg-chart-seri-3",
  "bg-chart-seri-4",
  "bg-chart-seri-5",
  "bg-chart-seri-6",
  "bg-chart-seri-7",
  "bg-chart-seri-8",
];

export function kelasWarnaPeran(n: number) {
  return WARNA_PERAN[n] ?? WARNA_PERAN[0]!;
}

export function ChipPeran({ nama, warna, className }: { nama: string; warna: number; className?: string }) {
  return (
    <span
      className={cn(
        "mt-label-m inline-flex max-w-full shrink-0 items-center gap-1.5 rounded-full border border-border-default bg-bg-surface px-2 py-0.5 text-text-primary",
        className,
      )}
    >
      <span className={cn("size-2 shrink-0 rounded-full", kelasWarnaPeran(warna))} aria-hidden />
      <span className="truncate">{nama}</span>
    </span>
  );
}

/** Eyebrow maroon (penanda, bukan tombol). */
export function Eyebrow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn("mt-label-m uppercase text-action-accent-subtle-text", className)}>{children}</p>;
}
