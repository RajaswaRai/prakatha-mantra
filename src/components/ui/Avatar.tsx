import { ImageIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { inisial as buatInisial } from "@/lib/format";

const UKURAN = {
  xs: "size-6 text-[10px]",
  s: "size-8 text-xs",
  m: "size-10 text-sm",
  l: "size-12 text-base",
  xl: "size-16 text-lg",
} as const;

export function Avatar({
  nama,
  ukuran = "m",
  className,
}: {
  nama: string;
  ukuran?: keyof typeof UKURAN;
  className?: string;
}) {
  return (
    <span
      role="img"
      aria-label={nama}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full bg-misc-avatar-bg font-semibold text-misc-avatar-text select-none",
        UKURAN[ukuran],
        className,
      )}
    >
      <span aria-hidden>{buatInisial(nama)}</span>
    </span>
  );
}

export function GrupAvatar({ nama, maks = 5, total, ukuran = "s" }: { nama: string[]; maks?: number; total?: number; ukuran?: "s" | "m" }) {
  const tampil = nama.slice(0, maks);
  const sisa = (total ?? nama.length) - tampil.length;
  return (
    <div className="flex items-center">
      {tampil.map((n, i) => (
        <Avatar key={n + i} nama={n} ukuran={ukuran} className={cn("ring-2 ring-bg-surface", i > 0 && "-ml-2")} />
      ))}
      {sisa > 0 ? (
        <span
          className={cn(
            "-ml-2 inline-flex items-center justify-center rounded-full bg-bg-surface-sunken font-semibold text-text-secondary ring-2 ring-bg-surface",
            ukuran === "s" ? "size-8 text-[11px]" : "size-10 text-xs",
          )}
        >
          +{sisa}
        </span>
      ) : null}
    </div>
  );
}

/** Placeholder foto dengan rasio tetap (token misc/photo-placeholder). */
export function Foto({
  rasio = "16/9",
  keterangan,
  src,
  alt = "",
  className,
  prioritas,
  sizes = "100vw",
}: {
  rasio?: "16/9" | "4/3" | "1/1" | "3/2" | "21/9" | "3/4";
  keterangan?: string;
  src?: string;
  alt?: string;
  className?: string;
  prioritas?: boolean;
  sizes?: string;
}) {
  const aspek = {
    "16/9": "aspect-[16/9]",
    "4/3": "aspect-[4/3]",
    "1/1": "aspect-square",
    "3/2": "aspect-[3/2]",
    "21/9": "aspect-[21/9]",
    "3/4": "aspect-[3/4]",
  }[rasio];
  if (src)
    return (
      // eslint-disable-next-line @next/next/no-img-element -- gambar statis demo; srcset tunggal
      <img
        src={src}
        srcSet={`${src} 1x`}
        sizes={sizes}
        alt={alt}
        loading={prioritas ? "eager" : "lazy"}
        decoding="async"
        className={cn("w-full rounded-xl bg-misc-photo-placeholder object-cover", aspek, className)}
      />
    );
  return (
    <div
      role={keterangan ? "img" : undefined}
      aria-label={keterangan}
      className={cn(
        "relative flex w-full items-center justify-center overflow-hidden rounded-xl bg-misc-photo-placeholder text-text-muted",
        aspek,
        className,
      )}
    >
      <div className="flex max-w-[80%] flex-col items-center gap-2 text-center">
        <ImageIcon size={28} aria-hidden />
        {keterangan ? <span className="mt-caption line-clamp-2">{keterangan}</span> : null}
      </div>
    </div>
  );
}
