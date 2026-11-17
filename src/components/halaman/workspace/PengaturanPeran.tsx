"use client";

import { useMemo, useState } from "react";
import { ArrowDown, ArrowLeft, ArrowUp, ChevronRight, History, Lock, Plus, Trash2 } from "lucide-react";
import { ChipPeran, kelasWarnaPeran } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input, Switch } from "@/components/ui/Form";
import { Blok } from "@/components/ui/Kartu";
import { Riwayat } from "@/components/ui/Lainnya";
import { Modal } from "@/components/ui/Modal";
import { KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { useToast } from "@/components/ui/Toast";
import { useWorkspace } from "@/components/shell/Workspace";
import { idAcak } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useMuat } from "@/services/inti";
import { simpanPeran, useAnggota, usePeran } from "@/services/workspace";
import { DEFINISI_IZIN, type Peran } from "@/data/workspace";
import { BarSimpan, KepalaTab } from "./Bersama";

const GRUP = [...new Set(DEFINISI_IZIN.map((i) => i.grup))];
const WARNA = [1, 2, 3, 4, 5, 6, 7, 8, 0];

/** S10 · Peran ala Discord: desktop daftar kiri + detail kanan; HP daftar → ketuk → detail (izin dalam grup yang bisa dilipat). */
export function PengaturanPeran() {
  const w = useWorkspace();
  const toast = useToast();
  const { status, ulangi } = useMuat("peran-" + w.slug);
  const { peran: tersimpan, riwayat } = usePeran(w.slug);
  const anggota = useAnggota(w.slug);
  const [draf, setDraf] = useState<Peran[] | null>(null);
  const [pilihId, setPilihId] = useState<string>("staf");
  const [detailHp, setDetailHp] = useState(false);
  const [hapus, setHapus] = useState<Peran | null>(null);
  const [simpan, setSimpan] = useState(false);
  const peran = draf ?? tersimpan;
  const pilih = peran.find((p) => p.id === pilihId) ?? peran[0]!;
  const jumlah = useMemo(() => {
    const m: Record<string, number> = {};
    for (const a of anggota) if (a.status === "aktif") m[a.peran] = (m[a.peran] ?? 0) + 1;
    return m;
  }, [anggota]);
  const pemegang = anggota.filter((a) => a.status === "aktif" && a.peran === pilih.nama);

  const ubah = (x: Partial<Peran>) => setDraf(peran.map((p) => (p.id === pilih.id ? { ...p, ...x } : p)));
  const geser = (arah: -1 | 1) => {
    const i = peran.findIndex((p) => p.id === pilih.id);
    const j = i + arah;
    // Ketua selalu teratas & Anggota selalu terbawah.
    if (j <= 0 || j >= peran.length - 1) return;
    const b = [...peran];
    [b[i], b[j]] = [b[j]!, b[i]!];
    setDraf(b);
  };
  const tambah = () => {
    const id = idAcak("peran");
    const b = [...peran];
    b.splice(b.length - 1, 0, { id, nama: "Peran baru", warna: 7, izin: ["lihat"], anggota: 0 });
    setDraf(b);
    setPilihId(id);
    setDetailHp(true);
  };
  const izinPunya = (id: string) => pilih.izin.includes(id);
  const aturIzin = (id: string, on: boolean) => ubah({ izin: on ? [...pilih.izin, id] : pilih.izin.filter((x) => x !== id) });

  const kirim = async () => {
    const kosong = peran.find((p) => p.nama.trim().length < 2);
    if (kosong) {
      setPilihId(kosong.id);
      toast({ judul: "Nama peran belum diisi", isi: "Setiap peran butuh nama minimal 2 karakter.", jenis: "galat" });
      return;
    }
    const lama = new Map(tersimpan.map((p) => [p.id, p]));
    const berubah = peran.filter((p) => JSON.stringify(p) !== JSON.stringify(lama.get(p.id))).map((p) => p.nama);
    setSimpan(true);
    try {
      await simpanPeran(w.slug, peran, w.persona.nama, berubah.length ? `Mengubah peran: ${berubah.join(", ")}` : "Mengubah urutan peran");
      toast({ judul: "Peran disimpan", isi: "Izin baru langsung berlaku untuk anggota dengan peran tersebut.", jenis: "sukses" });
      setDraf(null);
    } finally {
      setSimpan(false);
    }
  };

  const konfirmasiHapus = () => {
    if (!hapus) return;
    const b = peran.filter((p) => p.id !== hapus.id);
    setDraf(b);
    setPilihId(b[b.length - 2]?.id ?? b[0]!.id);
    setDetailHp(false);
    setHapus(null);
  };

  const daftar = (
    <nav aria-label="Daftar peran" className="min-w-0">
      <ol className="space-y-1">
        {peran.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              aria-current={p.id === pilih.id ? "true" : undefined}
              onClick={() => (setPilihId(p.id), setDetailHp(true))}
              className={cn(
                "flex min-h-12 w-full items-center gap-3 rounded-md px-3 text-left md:min-h-10",
                p.id === pilih.id ? "md:bg-bg-selected" : "hover:bg-bg-hover",
              )}
            >
              <span className={cn("size-3 shrink-0 rounded-full", kelasWarnaPeran(p.warna))} aria-hidden />
              <span className="mt-body-s-strong min-w-0 flex-1 truncate text-text-primary">{p.nama}</span>
              {p.terkunci ? <Lock size={14} className="shrink-0 text-text-muted" aria-label="Peran bawaan" /> : null}
              <span className="mt-caption shrink-0 tabular-nums text-text-muted">{jumlah[p.nama] ?? 0}</span>
              <ChevronRight size={16} className="shrink-0 text-text-muted md:hidden" aria-hidden />
            </button>
          </li>
        ))}
      </ol>
      <Button varian="secondary" ikonKiri={Plus} penuh className="mt-3" onClick={tambah}>
        Buat peran
      </Button>
    </nav>
  );

  const kunciKetua = pilih.id === "ketua";
  const detail = (
    <div className="min-w-0 space-y-5">
      <button type="button" onClick={() => setDetailHp(false)} className="mt-body-s-strong inline-flex min-h-11 items-center gap-1.5 text-text-link md:hidden">
        <ArrowLeft size={16} aria-hidden /> Semua peran
      </button>
      <Blok judul={`Peran · ${pilih.nama || "tanpa nama"}`} idJudul="pr-detail">
        <Field label="Nama peran" id="pr-nama" wajib maks={24} panjang={pilih.nama.length}>
          {(p) => <Input id={p.id} aria-describedby={p.describedBy} value={pilih.nama} disabled={pilih.terkunci} onChange={(e) => ubah({ nama: e.target.value.slice(0, 24) })} />}
        </Field>
        <fieldset className="min-w-0">
          <legend className="mt-body-s-strong text-text-primary">Warna</legend>
          <div className="mt-2 flex flex-wrap gap-2">
            {WARNA.map((n) => (
              <label key={n} className="relative inline-flex size-11 cursor-pointer items-center justify-center rounded-full has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-border-focus md:size-9">
                <input type="radio" name="pr-warna" className="sr-only" checked={pilih.warna === n} onChange={() => ubah({ warna: n })} aria-label={n ? `Warna ${n}` : "Netral"} />
                <span className={cn("size-7 rounded-full", kelasWarnaPeran(n), pilih.warna === n && "ring-2 ring-border-focus ring-offset-2 ring-offset-bg-surface")} aria-hidden />
              </label>
            ))}
          </div>
        </fieldset>
        <div className="flex flex-wrap items-center gap-2">
          <Button varian="secondary" ukuran="s" ikonKiri={ArrowUp} onClick={() => geser(-1)} disabled={kunciKetua || pilih.id === "anggota" || peran.indexOf(pilih) <= 1}>
            Naikkan
          </Button>
          <Button varian="secondary" ukuran="s" ikonKiri={ArrowDown} onClick={() => geser(1)} disabled={kunciKetua || pilih.id === "anggota" || peran.indexOf(pilih) >= peran.length - 2}>
            Turunkan
          </Button>
          {!pilih.terkunci ? (
            <Button varian="ghost" ukuran="s" ikonKiri={Trash2} onClick={() => setHapus(pilih)}>
              Hapus peran
            </Button>
          ) : null}
        </div>
        <p className="mt-caption text-text-muted">Urutan menentukan hierarki: anggota hanya bisa memberi peran di bawah perannya sendiri.</p>
      </Blok>

      <Blok judul="Izin" idJudul="pr-izin">
        {kunciKetua ? <p className="mt-body-s -mt-2 text-text-secondary">Ketua selalu memiliki semua izin.</p> : null}
        <div className="space-y-3">
          {GRUP.map((g) => {
            const item = DEFINISI_IZIN.filter((i) => i.grup === g);
            const aktif = item.filter((i) => izinPunya(i.id)).length;
            return (
              <details key={g} open className="group rounded-lg border border-border-default">
                <summary className="flex min-h-12 cursor-pointer list-none items-center gap-2 px-4">
                  <span className="mt-body-s-strong flex-1 text-text-primary">{g}</span>
                  <span className="mt-caption text-text-muted">
                    {aktif}/{item.length} aktif
                  </span>
                  <ChevronRight size={16} className="text-text-muted transition-transform group-open:rotate-90" aria-hidden />
                </summary>
                <ul className="divide-y divide-border-default border-t border-border-default px-4">
                  {item.map((i) => (
                    <li key={i.id} className="py-1">
                      <Switch
                        label={i.judul}
                        keterangan={i.ket}
                        nyala={izinPunya(i.id)}
                        disabled={kunciKetua || i.id === "lihat"}
                        onUbah={(on) => aturIzin(i.id, on)}
                      />
                    </li>
                  ))}
                </ul>
              </details>
            );
          })}
        </div>
      </Blok>

      <Blok judul={`Anggota dengan peran ini (${pemegang.length})`} idJudul="pr-anggota" tautan={{ label: "Atur di tab Anggota", href: `${w.base}/members` }}>
        {pemegang.length ? (
          <ul className="flex flex-wrap gap-2">
            {pemegang.slice(0, 12).map((a) => (
              <li key={a.id}>
                <ChipPeran nama={a.nama} warna={pilih.warna} />
              </li>
            ))}
            {pemegang.length > 12 ? <li className="mt-caption self-center text-text-muted">+{pemegang.length - 12} lainnya</li> : null}
          </ul>
        ) : (
          <p className="mt-body-s text-text-secondary">Belum ada anggota. Tetapkan peran dari tab Anggota · Atur peran.</p>
        )}
      </Blok>
    </div>
  );

  return (
    <div className="space-y-5">
      <KepalaTab judul="Peran" deskripsi="Buat dan urutkan peran, beri warna, lalu atur izinnya. Ketua bisa mengubah matriks izin bawaan." />
      <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar baris={6} />}>
        <div className="grid gap-5 md:grid-cols-[240px_minmax(0,1fr)]">
          <div className={cn(detailHp && "hidden md:block")}>{daftar}</div>
          <div className={cn(!detailHp && "hidden md:block")}>{detail}</div>
        </div>
        <Blok judul="Riwayat perubahan" ikon={History} idJudul="pr-riwayat">
          <Riwayat langkah={riwayat.slice(0, 5).map((r) => ({ judul: r.ringkas, ket: r.oleh, waktu: r.waktu, status: "selesai" as const }))} />
        </Blok>
        <BarSimpan keterangan={draf ? "Ada perubahan peran yang belum disimpan." : "Semua perubahan tersimpan."}>
          <Button varian="secondary" disabled={!draf} onClick={() => setDraf(null)}>
            Batalkan
          </Button>
          <Button memuat={simpan} disabled={!draf} onClick={kirim}>
            Simpan peran
          </Button>
        </BarSimpan>
      </KeadaanMuat>
      <Modal
        buka={!!hapus}
        onTutup={() => setHapus(null)}
        judul={`Hapus peran ${hapus?.nama ?? ""}?`}
        deskripsi={hapus && jumlah[hapus.nama] ? `${jumlah[hapus.nama]} anggota dengan peran ini akan menjadi Anggota biasa setelah disimpan.` : "Peran dihapus setelah kamu menekan Simpan peran."}
        hpPenuh={false}
        kaki={
          <>
            <Button varian="secondary" onClick={() => setHapus(null)}>
              Batal
            </Button>
            <Button varian="danger" onClick={konfirmasiHapus}>
              Hapus peran
            </Button>
          </>
        }
      >
        <p className="mt-body-s text-text-secondary">Izin peran ini tidak bisa dipulihkan setelah disimpan.</p>
      </Modal>
    </div>
  );
}
