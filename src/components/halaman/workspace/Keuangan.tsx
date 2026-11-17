"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Ban, Check, Download, Eye, FileImage, Plus, ReceiptText, X } from "lucide-react";
import { BadgeStatus } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ChipFilter, FilterBar } from "@/components/ui/Filter";
import { Field, Input, RingkasanError, Select } from "@/components/ui/Form";
import { Stat } from "@/components/ui/Kartu";
import { Menu } from "@/components/ui/Menu";
import { Modal } from "@/components/ui/Modal";
import { Segmented, Tab } from "@/components/ui/Navigasi";
import { EmptyState, KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { SelDua, TabelData, type KolomTabel } from "@/components/ui/TabelData";
import { useToast } from "@/components/ui/Toast";
import { TanpaAkses, useWorkspace } from "@/components/shell/Workspace";
import { formatAngka, rupiah, tanggalPendek, tanggalPenuh } from "@/lib/format";
import { HARI_INI_ISO } from "@/lib/hariIni";
import { useMuat } from "@/services/inti";
import { batalkanTransaksi, catatTransaksi, useBukti, useTransaksi, verifikasiBukti } from "@/services/workspace";
import type { BuktiBayar, Transaksi } from "@/data/workspace";
import { KepalaTab, keCsv, unduhTeks } from "./Bersama";

const KATEGORI = ["Iuran", "Sponsor", "Konsumsi", "Perlengkapan", "Transportasi", "Hadiah lomba", "Lain-lain"];

/** S09e · Keuangan: saldo, iuran masuk, verifikasi bukti (?tab=verifikasi), catat transaksi. */
export function HalamanKeuangan() {
  const w = useWorkspace();
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const bukti = useBukti(w.slug);
  const bolehKas = w.boleh("kas") || w.boleh("laporan");
  const bolehVerif = w.boleh("verifikasi-iuran");
  if (!bolehKas && !bolehVerif) return <TanpaAkses pesan="Keuangan hanya untuk Bendahara dan pengurus yang diberi izin kas atau laporan." kembali={w.base} />;
  const tab = bolehVerif && (sp.get("tab") === "verifikasi" || !bolehKas) ? "verifikasi" : "kas";
  const menunggu = bukti.filter((b) => b.status === "menunggu").length;

  return (
    <>
      <div className="space-y-5">
        <KepalaTab judul="Keuangan" deskripsi="Buku kas organisasi, iuran masuk, dan verifikasi bukti bayar anggota." />
        <Tab
          label="Bagian keuangan"
          aktif={tab}
          onPilih={(id) => router.replace(id === "verifikasi" ? `${pathname}?tab=verifikasi` : pathname, { scroll: false })}
          item={[
            ...(bolehKas ? [{ id: "kas", label: "Buku kas" }] : []),
            ...(bolehVerif ? [{ id: "verifikasi", label: "Verifikasi iuran", hitungan: menunggu || undefined }] : []),
          ]}
        />
        {tab === "verifikasi" ? <Verifikasi /> : <BukuKas />}
      </div>
    </>
  );
}

function BukuKas() {
  const w = useWorkspace();
  const toast = useToast();
  const { status, ulangi } = useMuat("kas-" + w.slug);
  const { daftar, saldo } = useTransaksi(w.slug);
  const [jenis, setJenis] = useState<"semua" | Transaksi["jenis"]>("semua");
  const [catat, setCatat] = useState(false);
  const [batal, setBatal] = useState<Transaksi | null>(null);
  const [membatalkan, setMembatalkan] = useState(false);
  const bolehCatat = w.boleh("kas");

  const okt = daftar.filter((t) => !t.dibatalkan && t.tanggal.startsWith("2026-10"));
  const masuk = okt.filter((t) => t.jenis === "pemasukan").reduce((s, t) => s + t.nominal, 0);
  const keluar = okt.filter((t) => t.jenis === "pengeluaran").reduce((s, t) => s + t.nominal, 0);
  const iuranMasuk = okt.filter((t) => t.kategori === "Iuran" && t.jenis === "pemasukan").reduce((s, t) => s + t.nominal, 0);
  const hasil = useMemo(() => [...daftar].filter((t) => jenis === "semua" || t.jenis === jenis).sort((a, b) => b.tanggal.localeCompare(a.tanggal)), [daftar, jenis]);

  const unduh = () => {
    unduhTeks(
      `buku-kas-${w.slug}-oktober-2026.csv`,
      keCsv([
        ["Tanggal", "Keterangan", "Kategori", "Jenis", "Nominal", "Dicatat oleh", "Status"],
        ...daftar.map((t) => [t.tanggal, t.keterangan, t.kategori, t.jenis, t.nominal, t.dicatat, t.dibatalkan ? "dibatalkan" : "berlaku"]),
        [],
        ["Saldo per 22 Okt 2026", "", "", "", saldo],
      ]),
    );
    toast({ judul: "Laporan buku kas diunduh", isi: "Format CSV · bisa dibuka di Excel atau Google Sheets.", jenis: "sukses" });
  };

  const konfirmasiBatal = async () => {
    if (!batal) return;
    setMembatalkan(true);
    try {
      await batalkanTransaksi(w.slug, batal.id);
      toast({ judul: "Transaksi dibatalkan", isi: `${batal.keterangan} tidak lagi dihitung di saldo. Riwayatnya tetap tersimpan.`, jenis: "sukses" });
      setBatal(null);
    } finally {
      setMembatalkan(false);
    }
  };

  const kolom: KolomTabel<Transaksi>[] = [
    { kunci: "ket", judul: "Keterangan", utama: true, render: (t) => <SelDua judul={<span className={t.dibatalkan ? "line-through" : undefined}>{t.keterangan}</span>} sub={`${tanggalPendek(t.tanggal)} · ${t.kategori}`} /> },
    { kunci: "dicatat", judul: "Dicatat oleh", sekunder: true, render: (t) => t.dicatat },
    { kunci: "jenis", judul: "Jenis", status: true, lebar: "w-36", render: (t) => <BadgeStatus grup="transaksi" status={t.dibatalkan ? "dibatalkan" : t.jenis} /> },
    {
      kunci: "nominal",
      judul: "Nominal",
      rata: "kanan",
      angka: true,
      lebar: "w-36",
      render: (t) => (
        <span className={t.dibatalkan ? "text-text-muted line-through" : t.jenis === "pemasukan" ? "text-status-success-text" : "text-text-primary"}>
          {t.jenis === "pemasukan" ? "+" : "−"}
          {rupiah(t.nominal)}
        </span>
      ),
    },
    ...(bolehCatat
      ? [
          {
            kunci: "aksi",
            judul: "Aksi",
            aksi: true,
            lebar: "w-16",
            render: (t: Transaksi) =>
              t.dibatalkan ? null : <Menu label={`Aksi untuk ${t.keterangan}`} item={[{ label: "Batalkan transaksi", ikon: Ban, bahaya: true, onPilih: () => setBatal(t) }]} />,
          } as KolomTabel<Transaksi>,
        ]
      : []),
  ];

  return (
    <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar tipe="stat" />}>
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <Stat angka={rupiah(saldo)} label="Saldo kas" sub={`Per ${tanggalPenuh(HARI_INI_ISO)}`} />
        <Stat angka={rupiah(masuk)} label="Pemasukan Oktober" sub={`${okt.filter((t) => t.jenis === "pemasukan").length} transaksi`} subNada="success" />
        <Stat angka={rupiah(keluar)} label="Pengeluaran Oktober" sub={`${okt.filter((t) => t.jenis === "pengeluaran").length} transaksi`} />
        <Stat angka={rupiah(iuranMasuk)} label="Iuran masuk Oktober" sub="Termasuk bukti yang disetujui" />
      </div>
      <div className="flex flex-col gap-3 md:flex-row md:items-center">
        <FilterBar className="flex-1">
          {(
            [
              ["semua", "Semua"],
              ["pemasukan", "Pemasukan"],
              ["pengeluaran", "Pengeluaran"],
            ] as const
          ).map(([s, l]) => (
            <ChipFilter key={s} aktif={jenis === s} onUbah={() => setJenis(s)}>
              {l}
            </ChipFilter>
          ))}
        </FilterBar>
        <div className="flex flex-col gap-2 sm:flex-row [&>*]:w-full sm:[&>*]:w-auto">
          {w.boleh("laporan") ? (
            <Button varian="secondary" ikonKiri={Download} onClick={unduh}>
              Unduh laporan
            </Button>
          ) : null}
          {bolehCatat ? (
            <Button ikonKiri={Plus} onClick={() => setCatat(true)}>
              Catat transaksi
            </Button>
          ) : null}
        </div>
      </div>
      <TabelData
        label="Buku kas"
        kolom={kolom}
        data={hasil}
        kunciBaris={(t) => t.id}
        kosong={<EmptyState ikon={ReceiptText} ringkas judul="Belum ada transaksi" isi={bolehCatat ? "Catat pemasukan atau pengeluaran pertama." : undefined} />}
      />
      {bolehCatat ? <ModalCatat buka={catat} onTutup={() => setCatat(false)} /> : null}
      <Modal
        buka={!!batal}
        onTutup={() => setBatal(null)}
        judul="Batalkan transaksi?"
        deskripsi="Transaksi tetap tercatat dengan tanda dibatalkan dan tidak dihitung di saldo."
        hpPenuh={false}
        kaki={
          <>
            <Button varian="secondary" onClick={() => setBatal(null)}>
              Kembali
            </Button>
            <Button varian="danger" memuat={membatalkan} onClick={konfirmasiBatal}>
              Batalkan transaksi
            </Button>
          </>
        }
      >
        <p className="mt-body-s text-text-secondary">
          {batal?.keterangan} · {batal ? rupiah(batal.nominal) : ""}
        </p>
      </Modal>
    </KeadaanMuat>
  );
}

function ModalCatat({ buka, onTutup }: { buka: boolean; onTutup: () => void }) {
  const w = useWorkspace();
  const toast = useToast();
  const [jenis, setJenis] = useState<Transaksi["jenis"]>("pengeluaran");
  const [tanggal, setTanggal] = useState(HARI_INI_ISO);
  const [ket, setKet] = useState("");
  const [kategori, setKategori] = useState("Konsumsi");
  const [nominal, setNominal] = useState("");
  const [galat, setGalat] = useState<{ id: string; pesan: string }[]>([]);
  const [simpan, setSimpan] = useState(false);
  const err = (id: string) => galat.find((g) => g.id === id)?.pesan;
  const angka = Number(nominal.replace(/\D/g, ""));

  const kirim = async () => {
    const g: { id: string; pesan: string }[] = [];
    if (ket.trim().length < 3) g.push({ id: "ct-ket", pesan: "Isi keterangan transaksi." });
    if (ket.length > 80) g.push({ id: "ct-ket", pesan: "Keterangan maksimal 80 karakter." });
    if (!angka || angka < 1000) g.push({ id: "ct-nominal", pesan: "Nominal minimal Rp1.000." });
    if (angka > 100_000_000) g.push({ id: "ct-nominal", pesan: "Nominal terlalu besar — periksa lagi." });
    if (!tanggal || tanggal > HARI_INI_ISO) g.push({ id: "ct-tanggal", pesan: "Tanggal tidak boleh setelah hari ini." });
    setGalat(g);
    if (g.length) return;
    setSimpan(true);
    try {
      await catatTransaksi(w.slug, { tanggal, keterangan: ket.trim(), kategori, jenis, nominal: angka, dicatat: w.persona.nama });
      toast({ judul: "Transaksi dicatat", isi: `${jenis === "pemasukan" ? "+" : "−"}${rupiah(angka)} · ${ket.trim()}`, jenis: "sukses" });
      setKet("");
      setNominal("");
      setGalat([]);
      onTutup();
    } finally {
      setSimpan(false);
    }
  };

  return (
    <Modal
      buka={buka}
      onTutup={onTutup}
      judul="Catat transaksi"
      kaki={
        <>
          <Button varian="secondary" onClick={onTutup}>
            Batal
          </Button>
          <Button memuat={simpan} onClick={kirim}>
            Simpan transaksi
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <RingkasanError galat={galat} />
        <Segmented
          label="Jenis transaksi"
          nilai={jenis}
          onUbah={(v) => (setJenis(v), setKategori(v === "pemasukan" ? "Sponsor" : "Konsumsi"))}
          opsi={[
            { nilai: "pengeluaran", label: "Pengeluaran" },
            { nilai: "pemasukan", label: "Pemasukan" },
          ]}
        />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Tanggal" id="ct-tanggal" wajib error={err("ct-tanggal")}>
            {(p) => <Input id={p.id} type="date" max={HARI_INI_ISO} aria-describedby={p.describedBy} invalid={p.invalid} value={tanggal} onChange={(e) => setTanggal(e.target.value)} />}
          </Field>
          <Field label="Nominal (Rp)" id="ct-nominal" wajib error={err("ct-nominal")} bantuan={angka ? rupiah(angka) : "Tanpa titik, mis. 150000"}>
            {(p) => <Input id={p.id} inputMode="numeric" aria-describedby={p.describedBy} invalid={p.invalid} value={nominal} onChange={(e) => setNominal(e.target.value.replace(/\D/g, ""))} placeholder="150000" />}
          </Field>
        </div>
        <Field label="Keterangan" id="ct-ket" wajib maks={80} panjang={ket.length} error={err("ct-ket")}>
          {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={ket} onChange={(e) => setKet(e.target.value)} placeholder="Mis. Konsumsi rapat pleno" />}
        </Field>
        <Field label="Kategori" id="ct-kategori">
          {(p) => (
            <Select id={p.id} value={kategori} onChange={(e) => setKategori(e.target.value)}>
              {KATEGORI.map((k) => (
                <option key={k}>{k}</option>
              ))}
            </Select>
          )}
        </Field>
      </div>
    </Modal>
  );
}

function Verifikasi() {
  const w = useWorkspace();
  const toast = useToast();
  const { status, ulangi } = useMuat("verifikasi-" + w.slug);
  const bukti = useBukti(w.slug);
  const [proses, setProses] = useState<string | null>(null);
  const [lihat, setLihat] = useState<BuktiBayar | null>(null);
  const menunggu = bukti.filter((b) => b.status === "menunggu");
  const selesai = bukti.filter((b) => b.status !== "menunggu");
  const total = menunggu.reduce((s, b) => s + b.nominal, 0);

  const putuskan = async (b: BuktiBayar, k: "disetujui" | "ditolak") => {
    setProses(b.id + k);
    try {
      await verifikasiBukti(w.slug, b, k);
      toast({
        judul: k === "disetujui" ? "Bukti disetujui" : "Bukti ditolak",
        isi: k === "disetujui" ? `${rupiah(b.nominal)} dari ${b.anggota} masuk ke buku kas.` : `${b.anggota} diminta mengunggah ulang.`,
        jenis: "sukses",
      });
      setLihat(null);
    } finally {
      setProses(null);
    }
  };

  const aksi = (b: BuktiBayar) => (
    <div className="flex flex-wrap gap-2">
      <Button ukuran="s" ikonKiri={Check} memuat={proses === b.id + "disetujui"} onClick={() => putuskan(b, "disetujui")} aria-label={`Setujui bukti ${b.anggota}`}>
        Setujui
      </Button>
      <Button ukuran="s" varian="secondary" ikonKiri={X} memuat={proses === b.id + "ditolak"} onClick={() => putuskan(b, "ditolak")} aria-label={`Tolak bukti ${b.anggota}`}>
        Tolak
      </Button>
      <Button ukuran="s" varian="ghost" ikonKiri={Eye} onClick={() => setLihat(b)} aria-label={`Lihat bukti ${b.anggota}`}>
        Lihat
      </Button>
    </div>
  );

  const kolom: KolomTabel<BuktiBayar>[] = [
    { kunci: "anggota", judul: "Anggota", utama: true, render: (b) => <SelDua judul={b.anggota} sub={b.info} /> },
    { kunci: "tagihan", judul: "Tagihan", render: (b) => b.tagihan },
    { kunci: "dikirim", judul: "Dikirim", lebar: "w-28", render: (b) => tanggalPendek(b.dikirim) },
    { kunci: "nominal", judul: "Nominal", rata: "kanan", angka: true, lebar: "w-28", render: (b) => rupiah(b.nominal) },
    {
      kunci: "status",
      judul: "Status",
      status: true,
      lebar: "w-40",
      render: (b) => <BadgeStatus grup="iuran" status={b.status === "menunggu" ? "menunggu-verifikasi" : b.status === "disetujui" ? "lunas" : "ditolak"} label={b.status === "disetujui" ? "Disetujui" : undefined} />,
    },
    { kunci: "aksi", judul: "Aksi", aksi: true, lebar: "w-72", render: (b) => (b.status === "menunggu" ? aksi(b) : <span className="mt-caption text-text-muted">Selesai</span>) },
  ];

  return (
    <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar baris={4} />}>
      <p className="mt-body-s text-text-secondary">
        {menunggu.length ? `${menunggu.length} bukti menunggu · total ${rupiah(total)}. Cocokkan nominal & tanggal dengan mutasi rekening.` : "Tidak ada bukti yang menunggu."}
      </p>
      <TabelData
        label="Bukti bayar menunggu verifikasi"
        kolom={kolom}
        data={menunggu}
        kunciBaris={(b) => b.id}
        kosong={<EmptyState ikon={Check} ringkas judul="Semua bukti sudah diverifikasi" isi="Bukti baru dari anggota muncul di sini." />}
      />
      {selesai.length ? (
        <details>
          <summary className="mt-body-s-strong inline-flex min-h-11 cursor-pointer items-center text-text-link hover:underline">Riwayat verifikasi ({formatAngka(selesai.length)})</summary>
          <div className="mt-3">
            <TabelData label="Riwayat verifikasi" kolom={kolom} data={selesai} kunciBaris={(b) => b.id} />
          </div>
        </details>
      ) : null}
      <Modal
        buka={!!lihat}
        onTutup={() => setLihat(null)}
        judul={`Bukti bayar · ${lihat?.anggota ?? ""}`}
        deskripsi={lihat ? `${lihat.tagihan} · ${rupiah(lihat.nominal)} · dikirim ${tanggalPenuh(lihat.dikirim)}` : undefined}
        kaki={lihat && lihat.status === "menunggu" ? aksi(lihat) : undefined}
      >
        <div className="flex aspect-[3/4] max-h-96 w-full flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-border-default bg-bg-surface-sunken text-text-muted">
          <FileImage size={40} aria-hidden />
          <p className="mt-body-s">Pratinjau bukti transfer (simulasi)</p>
        </div>
      </Modal>
    </KeadaanMuat>
  );
}
