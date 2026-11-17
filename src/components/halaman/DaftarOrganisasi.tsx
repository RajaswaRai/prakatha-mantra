"use client";

import { useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Plus, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { ChipFilter, ChipPilihan, FilterBar } from "@/components/ui/Filter";
import { Search } from "@/components/ui/Form";
import { KartuOrganisasi } from "@/components/ui/Kartu";
import { Tab } from "@/components/ui/Navigasi";
import { EmptyState, KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { useMuat } from "@/services/inti";
import { useKeanggotaan } from "@/services/mahasiswa";
import { usePersona } from "@/lib/persona";
import { FAKULTAS, KATEGORI_NAMA, ORGANISASI, type Kategori, type Organisasi } from "@/data/organisasi";

const JENIS = ["Semua", "UKM", "HIMA", "BEM"] as const;

/** Urut: pendaftaran yang segera ditutup lebih dulu, lalu dibuka/audisi, lalu ditutup. */
function urutan(o: Organisasi) {
  if (o.pendaftaran.status === "ditutup") return 1000;
  return o.pendaftaran.sisaHari ?? 500;
}

/**
 * Daftar organisasi — P02 (tamu) dan S06 (dashboard).
 * Dashboard menambah blok "Organisasimu" dan tautan ke halaman organisasi versi dashboard.
 */
export function DaftarOrganisasi({ mode }: { mode: "publik" | "dashboard" }) {
  const sp = useSearchParams();
  const [q, setQ] = useState(sp.get("q") ?? "");
  const [jenis, setJenis] = useState<(typeof JENIS)[number]>("Semua");
  const [kategori, setKategori] = useState<string[]>([]);
  const [fakultas, setFakultas] = useState<string[]>([]);
  const [dibuka, setDibuka] = useState(false);
  const { status, ulangi } = useMuat("organisasi");
  const { persona } = usePersona();
  const keanggotaan = useKeanggotaan(mode === "dashboard" ? persona?.id : undefined);
  const dash = mode === "dashboard";
  const href = (o: Organisasi) => (dash ? `/dashboard/organization/${o.slug}` : `/organization/${o.slug}`);
  const milikku = dash ? keanggotaan.map((k) => ({ k, o: ORGANISASI.find((o) => o.slug === k.orgSlug) })).filter((x) => x.o) : [];

  const basis = useMemo(
    () => ORGANISASI.filter((o) => !dash || !keanggotaan.some((k) => k.orgSlug === o.slug)),
    [dash, keanggotaan],
  );
  const hasil = useMemo(() => {
    const kata = q.trim().toLowerCase();
    return basis
      .filter((o) => jenis === "Semua" || o.jenis === jenis)
      .filter((o) => !kategori.length || kategori.includes(o.kategori))
      .filter((o) => !fakultas.length || fakultas.includes(o.fakultas))
      .filter((o) => !dibuka || o.pendaftaran.status !== "ditutup")
      .filter((o) => !kata || [o.nama, o.singkatan, o.deskripsi, KATEGORI_NAMA[o.kategori]].some((t) => t.toLowerCase().includes(kata)))
      .sort((a, b) => urutan(a) - urutan(b));
  }, [basis, q, jenis, kategori, fakultas, dibuka]);
  const hitung = (j: (typeof JENIS)[number]) => basis.filter((o) => j === "Semua" || o.jenis === j).length;
  const adaFilter = !!(q || kategori.length || fakultas.length || dibuka || jenis !== "Semua");
  const reset = () => {
    setQ("");
    setJenis("Semua");
    setKategori([]);
    setFakultas([]);
    setDibuka(false);
  };
  const totalDibuka = ORGANISASI.filter((o) => o.pendaftaran.status !== "ditutup").length;
  const saran = ORGANISASI.filter((o) => o.pendaftaran.status !== "ditutup" && !keanggotaan.some((k) => k.orgSlug === o.slug)).slice(0, 2);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 md:flex-row md:items-end md:justify-between">
        <div className="min-w-0">
          <h1 className={dash ? "mt-heading-h1 text-text-heading" : "mt-display-l text-text-heading-display"}>Organisasi</h1>
          <p className="mt-body-m mt-1 text-text-secondary">
            {ORGANISASI.length} organisasi resmi · {totalDibuka} sedang membuka pendaftaran
          </p>
        </div>
        {dash ? (
          <Button href="/dashboard/create-organization" varian="secondary" ikonKiri={Plus}>
            Ajukan organisasi baru
          </Button>
        ) : null}
      </div>

      {dash ? (
        <section aria-labelledby="judul-milikku" className="space-y-3">
          <h2 id="judul-milikku" className="mt-heading-h3 text-text-heading">
            Organisasimu
          </h2>
          {milikku.length ? (
            <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
              {milikku.map(({ k, o }) => (
                <KartuOrganisasi key={o!.slug} o={o!} href={`/dashboard/organization/${o!.slug}/menu`} bergabung jabatan={k.jabatan} />
              ))}
            </div>
          ) : (
            <EmptyState
              ringkas
              judul="Kamu belum bergabung ke organisasi"
              isi="Pilih organisasi yang membuka pendaftaran di bawah, lalu ajukan bergabung."
            />
          )}
          <h2 className="mt-heading-h3 pt-4 text-text-heading">Jelajahi organisasi lain</h2>
        </section>
      ) : null}

      <Tab
        label="Jenis organisasi"
        aktif={jenis}
        onPilih={(id) => setJenis(id as (typeof JENIS)[number])}
        item={JENIS.map((j) => ({ id: j, label: j, hitungan: hitung(j) }))}
      />

      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <Search nilai={q} onUbah={setQ} label="Cari organisasi" placeholder="Cari organisasi…" className="md:w-80" />
        <FilterBar>
          <ChipPilihan
            label="Kategori"
            opsi={(Object.keys(KATEGORI_NAMA) as Kategori[]).map((k) => ({ nilai: k, label: KATEGORI_NAMA[k] }))}
            terpilih={kategori}
            onUbah={setKategori}
          />
          <ChipPilihan label="Fakultas" opsi={FAKULTAS.map((f) => ({ nilai: f, label: f }))} terpilih={fakultas} onUbah={setFakultas} />
          <ChipFilter aktif={dibuka} onUbah={setDibuka}>
            Pendaftaran dibuka
          </ChipFilter>
          {adaFilter ? (
            <Button varian="link" ukuran="s" ikonKiri={RotateCcw} onClick={reset}>
              Reset
            </Button>
          ) : null}
        </FilterBar>
      </div>

      <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar tipe="kartu" baris={6} />}>
        {hasil.length ? (
          <>
            <p className="mt-body-s text-text-muted" aria-live="polite">
              Menampilkan {hasil.length} dari {basis.length} · urut: pendaftaran segera ditutup
            </p>
            <div className="grid gap-4 md:grid-cols-2 md:gap-5 xl:grid-cols-3 2xl:grid-cols-4">
              {hasil.map((o) => (
                <KartuOrganisasi key={o.slug} o={o} href={href(o)} />
              ))}
            </div>
          </>
        ) : (
          <div className="space-y-8">
            <EmptyState
              tipe="pencarian"
              judul={q ? `Tidak ada organisasi untuk "${q}"` : "Tidak ada organisasi yang cocok"}
              isi="Coba kata kunci lain atau hapus sebagian filter. Ingin mendirikan organisasi baru? Ajukan ke Pusat Kemahasiswaan."
              aksi={
                <>
                  <Button varian="secondary" onClick={reset}>
                    Hapus semua filter
                  </Button>
                  <Button href={dash ? "/dashboard/create-organization" : "/login?next=%2Fdashboard%2Fcreate-organization"} ikonKiri={Plus}>
                    Ajukan organisasi baru
                  </Button>
                </>
              }
            />
            {saran.length ? (
              <section aria-labelledby="judul-saran" className="space-y-4">
                <h2 id="judul-saran" className="mt-heading-h4 text-text-heading">
                  Mungkin yang kamu cari
                </h2>
                <div className="grid gap-4 md:grid-cols-2">
                  {saran.map((o) => (
                    <KartuOrganisasi key={o.slug} o={o} href={href(o)} />
                  ))}
                </div>
              </section>
            ) : null}
          </div>
        )}
      </KeadaanMuat>
    </div>
  );
}
