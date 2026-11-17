"use client";

import { cn } from "@/lib/utils";

export interface KolomTabel<T> {
  kunci: string;
  judul: string;
  render: (baris: T) => React.ReactNode;
  /** Kolom utama → judul kartu di HP. */
  utama?: boolean;
  /** Kolom status → BadgeStatus di kanan atas kartu HP. */
  status?: boolean;
  /** Kolom aksi → baris tombol di bawah kartu HP. */
  aksi?: boolean;
  /** Disembunyikan di tablet; isinya pindah ke baris kedua sel utama (§6.2). */
  sekunder?: boolean;
  lebar?: string;
  rata?: "kanan";
  angka?: boolean;
}

/**
 * TabelData: tabel di tablet/desktop, daftar kartu di HP (< 768).
 * Baris yang bisa diklik memakai tombol di sel utama, bukan onClick di <tr>, agar tetap bisa difokus keyboard.
 */
export function TabelData<T>({
  kolom,
  data,
  kunciBaris,
  label,
  kosong,
  barisTerpilih,
}: {
  kolom: KolomTabel<T>[];
  data: T[];
  kunciBaris: (b: T) => string;
  label: string;
  kosong?: React.ReactNode;
  barisTerpilih?: (b: T) => boolean;
}) {
  if (!data.length && kosong) return <>{kosong}</>;
  const utama = kolom.find((k) => k.utama) ?? kolom[0]!;
  const status = kolom.find((k) => k.status);
  const aksi = kolom.find((k) => k.aksi);
  const lain = kolom.filter((k) => k !== utama && k !== status && k !== aksi);
  const sekunder = kolom.filter((k) => k.sekunder);

  return (
    <>
      {/* Tablet & desktop */}
      <div className="hidden overflow-hidden rounded-xl border border-border-default bg-bg-surface md:block">
        <div className="scroll-tipis relative overflow-x-auto">
          <table className="w-full border-collapse text-left">
            <caption className="sr-only">{label}</caption>
            <thead className="bg-bg-surface-sunken">
              <tr className="border-b border-border-default">
                {kolom.map((k) => (
                  <th
                    key={k.kunci}
                    scope="col"
                    style={k.lebar ? { width: k.lebar } : undefined}
                    className={cn(
                      "mt-label-m whitespace-nowrap px-4 py-2.5 text-text-secondary",
                      k.sekunder && "hidden xl:table-cell",
                      k.rata === "kanan" && "text-right",
                      k.aksi && "text-right",
                    )}
                  >
                    {k.aksi ? <span className="sr-only">{k.judul}</span> : k.judul}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {data.map((b) => (
                <tr
                  key={kunciBaris(b)}
                  className={cn(
                    "border-b border-border-subtle last:border-0 transition-colors hover:bg-bg-hover",
                    barisTerpilih?.(b) && "bg-bg-selected",
                  )}
                >
                  {kolom.map((k) => (
                    <td
                      key={k.kunci}
                      className={cn(
                        "mt-body-s px-4 py-3 align-middle text-text-primary",
                        k.sekunder && "hidden xl:table-cell",
                        (k.rata === "kanan" || k.aksi) && "text-right",
                        k.angka && "mt-angka-tabel whitespace-nowrap",
                        k === utama && "min-w-[200px]",
                      )}
                    >
                      {k === utama ? (
                        <div className="min-w-0">
                          {k.render(b)}
                          {sekunder.length ? (
                            <div className="mt-caption mt-1 flex flex-wrap gap-x-3 text-text-muted xl:hidden">
                              {sekunder.map((s) => (
                                <span key={s.kunci}>
                                  {s.judul}: {s.render(b)}
                                </span>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      ) : k.aksi ? (
                        <div className="flex flex-wrap items-center justify-end gap-2">{k.render(b)}</div>
                      ) : (
                        k.render(b)
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* HP: daftar kartu */}
      <ul aria-label={label} className="flex flex-col gap-3 md:hidden">
        {data.map((b) => (
          <li
            key={kunciBaris(b)}
            className={cn("flex min-w-0 flex-col gap-3 rounded-xl border border-border-default bg-bg-surface p-4", barisTerpilih?.(b) && "bg-bg-selected")}
          >
            <div className="flex min-w-0 items-start gap-3">
              <div className="mt-body-s min-w-0 flex-1 text-text-primary">{utama.render(b)}</div>
              {status ? <div className="shrink-0">{status.render(b)}</div> : null}
            </div>
            {lain.length ? (
              <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1.5">
                {lain.map((k) => (
                  <div key={k.kunci} className="contents">
                    <dt className="mt-caption text-text-muted">{k.judul}</dt>
                    <dd className={cn("mt-body-s min-w-0 break-words text-text-primary", k.angka && "mt-angka-tabel")}>{k.render(b)}</dd>
                  </div>
                ))}
              </dl>
            ) : null}
            {aksi ? <div className="flex flex-wrap gap-2 [&>*]:flex-1">{aksi.render(b)}</div> : null}
          </li>
        ))}
      </ul>
    </>
  );
}

/** Sel dua baris: judul tebal + keterangan kecil. */
export function SelDua({ judul, sub, className }: { judul: React.ReactNode; sub?: React.ReactNode; className?: string }) {
  return (
    <div className={cn("min-w-0", className)}>
      <p className="mt-body-s-strong line-clamp-2 text-text-primary">{judul}</p>
      {sub ? <p className="mt-caption truncate text-text-muted">{sub}</p> : null}
    </div>
  );
}
