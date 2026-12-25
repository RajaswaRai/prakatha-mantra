"use client";

import { useMemo, useState } from "react";
import { History, MessageCircle, Pencil, Send, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { BadgeStatus } from "@/components/ui/Badge";
import { ChipFilter, FilterBar } from "@/components/ui/Filter";
import { Search } from "@/components/ui/Form";
import { Blok, KartuArtikel, Stat } from "@/components/ui/Kartu";
import { Modal } from "@/components/ui/Modal";
import { Tab } from "@/components/ui/Navigasi";
import { EmptyState, KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { SelDua, TabelData, type KolomTabel } from "@/components/ui/TabelData";
import { useToast } from "@/components/ui/Toast";
import { IsiHalaman, KepalaHalaman } from "@/components/shell/Mahasiswa";
import { usePersona } from "@/lib/persona";
import { formatAngka } from "@/lib/format";
import { useMuat } from "@/services/inti";
import { hapusTulisan, tarikTulisan, useTulisan } from "@/services/blog";
import { ARTIKEL, cariArtikel } from "@/data/artikel";
import { KOMENTAR_TERBARU, type TulisanBlog } from "@/data/lainnya";

type Saring = "semua" | TulisanBlog["status"];

/** S14 · Blog saya (tulisan, statistik, alur terbit) · S14c · belum punya tulisan. */
export function BlogSaya() {
  const { persona } = usePersona();
  const toast = useToast();
  const { status, ulangi } = useMuat("blog-saya");
  const [tulisan] = useTulisan(persona?.id);
  const [tab, setTab] = useState("tulisan");
  const [saring, setSaring] = useState<Saring>("semua");
  const [q, setQ] = useState("");
  const [hapus, setHapus] = useState<TulisanBlog | null>(null);
  const [memuat, setMemuat] = useState<string | null>(null);

  const hasil = useMemo(() => {
    const kata = q.trim().toLowerCase();
    return tulisan.filter((t) => saring === "semua" || t.status === saring).filter((t) => !kata || t.judul.toLowerCase().includes(kata));
  }, [tulisan, saring, q]);

  if (!persona) return null;
  const hitung = (s: Saring) => (s === "semua" ? tulisan.length : tulisan.filter((t) => t.status === s).length);
  const terbit = tulisan.filter((t) => t.status === "terbit");
  const ditinjau = tulisan.filter((t) => t.status === "review");
  const draf = tulisan.filter((t) => t.status === "draft");
  const komentar = persona.id === "raka" ? KOMENTAR_TERBARU : [];

  const tarik = async (t: TulisanBlog) => {
    setMemuat(t.id);
    try {
      await tarikTulisan(persona.id, t.id);
      toast({ judul: "Tulisan ditarik dari tinjauan", isi: "Statusnya kembali menjadi draf.", jenis: "sukses" });
    } finally {
      setMemuat(null);
    }
  };
  const konfirmasiHapus = async () => {
    if (!hapus) return;
    setMemuat(hapus.id);
    try {
      await hapusTulisan(persona.id, hapus.id);
      toast({ judul: "Draf dihapus", isi: `"${hapus.judul}" tidak lagi ada di daftar tulisanmu.`, jenis: "sukses" });
      setHapus(null);
    } finally {
      setMemuat(null);
    }
  };

  const kolom: KolomTabel<TulisanBlog>[] = [
    { kunci: "judul", judul: "Artikel · terbit sebagai", utama: true, render: (t) => <SelDua judul={t.judul} sub={`${t.terbitSebagai} · ${t.meta}`} /> },
    { kunci: "status", judul: "Status", status: true, lebar: "w-36", render: (t) => <BadgeStatus grup="artikel" status={t.status} /> },
    { kunci: "dibaca", judul: "Dibaca", lebar: "w-20", rata: "kanan", angka: true, render: (t) => (t.dibaca ? formatAngka(t.dibaca) : "—") },
    {
      kunci: "aksi",
      judul: "Aksi",
      aksi: true,
      lebar: "w-48",
      render: (t) => {
        const artikel = t.slugTerbit ? cariArtikel(t.slugTerbit) : undefined;
        return (
          <div className="flex flex-wrap gap-2">
            {t.status === "draft" ? (
              <>
                <Button href={`/dashboard/blog/write?id=${t.id}`} ukuran="s" ikonKiri={Pencil}>
                  Lanjutkan
                </Button>
                <Button varian="ghost" ukuran="s" ikonKiri={Trash2} onClick={() => setHapus(t)}>
                  Hapus
                </Button>
              </>
            ) : t.status === "review" ? (
              <>
                <Button href={`/dashboard/blog/write?id=${t.id}`} varian="secondary" ukuran="s">
                  Lihat
                </Button>
                <Button varian="ghost" ukuran="s" memuat={memuat === t.id} onClick={() => tarik(t)}>
                  Tarik
                </Button>
              </>
            ) : (
              <>
                <Button href={artikel ? `/blog/${artikel.slug}` : `/dashboard/blog/write?id=${t.id}`} varian="secondary" ukuran="s">
                  Lihat
                </Button>
                <Button href={`/dashboard/blog/write?id=${t.id}`} varian="ghost" ukuran="s" ikonKiri={Pencil}>
                  Ubah
                </Button>
              </>
            )}
          </div>
        );
      },
    },
  ];

  return (
    <IsiHalaman lebar="7xl">
      <KepalaHalaman
        judul="Blog"
        deskripsi="Tulis cerita kegiatan, panduan, atau pengalamanmu. Setelah ditinjau, tulisan terbit di Blog kampus."
        aksi={
          <Button href="/dashboard/blog/write" ikonKiri={Pencil}>
            Tulis artikel
          </Button>
        }
      />
      <Tab
        label="Bagian blog"
        aktif={tab}
        onPilih={setTab}
        item={[
          { id: "tulisan", label: "Tulisan saya", hitungan: tulisan.length },
          { id: "baca", label: "Baca blog kampus" },
        ]}
      />

      {tab === "baca" ? (
        <div className="grid gap-x-8 gap-y-5 md:grid-cols-2">
          {ARTIKEL.map((a) => (
            <KartuArtikel key={a.slug} a={a} href={`/blog/${a.slug}`} />
          ))}
        </div>
      ) : (
        <KeadaanMuat
          status={status}
          onUlangi={ulangi}
          skeleton={<SkeletonDaftar baris={4} />}
          kosong={
            !tulisan.length && (
              <EmptyState
                ikon={Pencil}
                judul="Kamu belum punya tulisan"
                isi="Ceritakan kegiatan organisasimu atau bagikan tips kuliah. Draf tersimpan otomatis dan hanya kamu yang bisa melihatnya."
                aksi={
                  <Button href="/dashboard/blog/write" ikonKiri={Pencil}>
                    Tulis artikel pertamamu
                  </Button>
                }
              />
            )
          }
        >
          <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
            <Stat angka={String(terbit.length)} label="Terbit" sub={`${formatAngka(terbit.reduce((s, t) => s + (t.dibaca ?? 0), 0))} kali dibaca`} />
            <Stat angka={String(ditinjau.length)} label="Menunggu tinjauan" sub={ditinjau[0]?.meta} subNada="accent" />
            <Stat angka={String(draf.length)} label="Draf" sub={draf[0]?.meta} />
            <Stat angka={String(komentar.length)} label="Komentar baru" sub={komentar[0] ? `Di "${komentar[0].artikel}"` : undefined} />
          </div>

          <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
            <div className="min-w-0 space-y-4">
              <div className="flex flex-col gap-3 md:flex-row md:items-center">
                <FilterBar className="flex-1">
                  {(
                    [
                      ["semua", "Semua"],
                      ["terbit", "Terbit"],
                      ["review", "Ditinjau"],
                      ["draft", "Draf"],
                    ] as [Saring, string][]
                  ).map(([s, l]) => (
                    <ChipFilter key={s} aktif={saring === s} onUbah={() => setSaring(s)} hitungan={hitung(s)}>
                      {l}
                    </ChipFilter>
                  ))}
                </FilterBar>
                <Search nilai={q} onUbah={setQ} label="Cari tulisanmu" placeholder="Cari tulisanmu…" className="md:w-64" />
              </div>
              <TabelData
                label="Tulisan saya"
                kolom={kolom}
                data={hasil}
                kunciBaris={(t) => t.id}
                kosong={<EmptyState tipe="pencarian" ringkas judul="Tidak ada tulisan yang cocok" isi="Coba filter atau kata kunci lain." />}
              />
              <p className="mt-caption text-text-muted">Artikel yang sudah terbit tetap bisa diubah; perubahan ditinjau ulang sebelum tampil.</p>
            </div>

            <div className="flex min-w-0 flex-col gap-5">
              <Blok judul="Alur terbit" ikon={Send} idJudul="h-alur-terbit">
                <ol className="space-y-3">
                  {[
                    ["Tulis & simpan draf", "Tersimpan otomatis, hanya kamu yang melihat"],
                    ["Kirim untuk ditinjau", "Pribadi → Pusat Kemahasiswaan · atas nama organisasi → Ketua organisasi"],
                    ["Terbit di Blog kampus", "Atas nama organisasi juga tampil di web organisasinya"],
                  ].map(([j, k], i) => (
                    <li key={j} className="flex gap-3">
                      <span className="mt-label-s inline-flex size-6 shrink-0 items-center justify-center rounded-full bg-action-primary-subtle text-action-primary-subtle-text">{i + 1}</span>
                      <div className="min-w-0">
                        <p className="mt-body-s-strong text-text-primary">{j}</p>
                        <p className="mt-caption text-text-secondary">{k}</p>
                      </div>
                    </li>
                  ))}
                </ol>
              </Blok>
              {ditinjau[0] ? (
                <Blok judul="Sedang ditinjau" ikon={History} idJudul="h-ditinjau">
                  <p className="mt-body-s-strong text-text-primary">{ditinjau[0].judul}</p>
                  <p className="mt-caption text-text-secondary">
                    {ditinjau[0].terbitSebagai === "Pribadi" ? "Ditinjau Pusat Kemahasiswaan" : "Ditinjau Nadia Azzahra (Ketua HMTI)"} · biasanya 1–2 hari. Kamu dapat notifikasi saat terbit atau ada catatan revisi.
                  </p>
                </Blok>
              ) : null}
              {komentar.length ? (
                <Blok judul="Komentar terbaru" ikon={MessageCircle} idJudul="h-komentar">
                  <ul className="space-y-3">
                    {komentar.map((k) => (
                      <li key={k.nama + k.waktu} className="flex gap-3">
                        <Avatar nama={k.nama} ukuran="s" />
                        <div className="min-w-0">
                          <p className="mt-body-s-strong text-text-primary">
                            {k.nama} <span className="mt-caption font-normal text-text-muted">· {k.waktu}</span>
                          </p>
                          <p className="mt-body-s text-text-secondary">&ldquo;{k.isi}&rdquo;</p>
                          <p className="mt-caption text-text-muted">di {k.artikel}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                </Blok>
              ) : null}
            </div>
          </div>
        </KeadaanMuat>
      )}

      <Modal
        buka={!!hapus}
        onTutup={() => setHapus(null)}
        judul="Hapus draf ini?"
        hpPenuh={false}
        kaki={
          <>
            <Button varian="secondary" onClick={() => setHapus(null)}>
              Batal
            </Button>
            <Button varian="danger" ikonKiri={Trash2} memuat={!!hapus && memuat === hapus.id} onClick={konfirmasiHapus}>
              Hapus draf
            </Button>
          </>
        }
      >
        <p className="mt-body-m text-text-primary">&ldquo;{hapus?.judul}&rdquo; akan dihapus dari perangkat ini dan tidak bisa dikembalikan.</p>
      </Modal>
    </IsiHalaman>
  );
}
