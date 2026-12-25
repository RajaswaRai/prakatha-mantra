"use client";

import { useState } from "react";
import { Banknote, Copy, Landmark, QrCode, Receipt, Upload } from "lucide-react";
import { BadgeStatus } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Blok, Stat } from "@/components/ui/Kartu";
import { EmptyState, KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { SelDua, TabelData, type KolomTabel } from "@/components/ui/TabelData";
import { useToast } from "@/components/ui/Toast";
import { useWorkspace } from "@/components/shell/Workspace";
import { ModalUnggahBukti } from "@/components/halaman/dashboard/ModalUnggahBukti";
import { rupiah, selisihHari, tanggalPenuh } from "@/lib/format";
import { useMuat } from "@/services/inti";
import { namaBulanTagihan, useIuranSaya, usePengaturanIuran } from "@/services/workspace";
import { REKENING, type TagihanIuran } from "@/data/workspace";
import { KepalaTab } from "./Bersama";

const BISA_BAYAR: TagihanIuran["status"][] = ["belum", "sebagian", "ditolak"];

/** S08e · Iuran saya: tagihan aktif, sisa, riwayat per bulan, unggah bukti, info rekening. */
export function HalamanIuranSaya() {
  const w = useWorkspace();
  const toast = useToast();
  const { status, ulangi } = useMuat("iuran-" + w.slug);
  const [iuran] = useIuranSaya(w.persona.id, w.slug);
  const [atur] = usePengaturanIuran(w.slug);
  const [unggah, setUnggah] = useState<TagihanIuran | null>(null);

  const terurut = [...iuran].sort((a, b) => b.bulan.localeCompare(a.bulan));
  const aktif = terurut.filter((t) => t.status !== "lunas");
  const sisa = aktif.reduce((s, t) => s + (t.nominal - t.dibayar), 0);
  const dibayar = terurut.reduce((s, t) => s + t.dibayar, 0);
  const terdekat = [...aktif].filter((t) => BISA_BAYAR.includes(t.status)).sort((a, b) => a.jatuhTempo.localeCompare(b.jatuhTempo))[0];

  const salin = async () => {
    try {
      await navigator.clipboard.writeText(REKENING.nomor.replace(/\D/g, ""));
      toast({ judul: "Nomor rekening disalin", isi: "Ini nomor contoh untuk simulasi.", jenis: "sukses" });
    } catch {
      toast({ judul: "Tidak bisa menyalin", isi: "Salin manual nomor rekening di atas.", jenis: "galat" });
    }
  };

  const kolom: KolomTabel<TagihanIuran>[] = [
    { kunci: "bulan", judul: "Periode", utama: true, render: (t) => <SelDua judul={`Iuran ${namaBulanTagihan(t.bulan)}`} sub={`Jatuh tempo ${tanggalPenuh(t.jatuhTempo)}`} /> },
    { kunci: "nominal", judul: "Tagihan", rata: "kanan", angka: true, render: (t) => rupiah(t.nominal) },
    { kunci: "dibayar", judul: "Dibayar", rata: "kanan", angka: true, render: (t) => rupiah(t.dibayar) },
    { kunci: "sisa", judul: "Sisa", rata: "kanan", angka: true, render: (t) => rupiah(t.nominal - t.dibayar) },
    { kunci: "status", judul: "Status", status: true, lebar: "w-44", render: (t) => <BadgeStatus grup="iuran" status={t.status} /> },
    {
      kunci: "aksi",
      judul: "Aksi",
      aksi: true,
      lebar: "w-44",
      render: (t) =>
        BISA_BAYAR.includes(t.status) ? (
          <Button ukuran="s" ikonKiri={Upload} onClick={() => setUnggah(t)}>
            {t.status === "ditolak" ? "Unggah ulang" : "Unggah bukti"}
          </Button>
        ) : t.status === "menunggu-verifikasi" ? (
          <span className="mt-caption text-text-muted">Diverifikasi 1–2 hari kerja</span>
        ) : (
          <span className="mt-caption text-status-success-text">Tercatat</span>
        ),
    },
  ];

  return (
    <div className="space-y-5">
      <KepalaTab
        judul="Iuran saya"
        deskripsi={`Iuran anggota ${w.org.singkatan} ${rupiah(atur.nominal)} per ${atur.periode === "bulanan" ? "bulan" : "semester"}${atur.bolehSebagian ? " · boleh dibayar sebagian" : ""}.`}
        aksi={
          terdekat ? (
            <Button ikonKiri={Upload} onClick={() => setUnggah(terdekat)}>
              Unggah bukti bayar
            </Button>
          ) : undefined
        }
      />
      <KeadaanMuat
        status={status}
        onUlangi={ulangi}
        skeleton={<SkeletonDaftar tipe="stat" />}
        kosong={!iuran.length && <EmptyState ikon={Receipt} judul="Belum ada tagihan iuran" isi={`Tagihan iuranmu di ${w.org.singkatan} akan muncul di sini setiap periode.`} />}
      >
        <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-3">
          <Stat
            angka={rupiah(sisa)}
            label="Sisa tagihan"
            sub={terdekat ? `Jatuh tempo ${tanggalPenuh(terdekat.jatuhTempo)}${selisihHari(terdekat.jatuhTempo) >= 0 ? ` · ${selisihHari(terdekat.jatuhTempo)} hari lagi` : ` · lewat ${-selisihHari(terdekat.jatuhTempo)} hari`}` : sisa ? "Menunggu verifikasi" : "Semua lunas"}
            subNada={terdekat ? "accent" : sisa ? undefined : "success"}
          />
          <Stat angka={rupiah(dibayar)} label="Sudah dibayar" sub={`${terurut.filter((t) => t.status === "lunas").length} periode lunas`} />
          <Stat angka={String(aktif.length)} label="Tagihan aktif" sub={aktif.map((t) => namaBulanTagihan(t.bulan).split(" ")[0]).join(", ") || "—"} className="col-span-2 xl:col-span-1" />
        </div>
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-3">
            <h3 className="mt-heading-h4 text-text-heading">Riwayat per bulan</h3>
            <TabelData label="Riwayat iuran" kolom={kolom} data={terurut} kunciBaris={(t) => t.id} />
            {atur.bolehSebagian ? <p className="mt-caption text-text-muted">Pembayaran sebagian diterima; sisanya ditagih sampai lunas.</p> : null}
          </div>
          <div className="min-w-0 space-y-5">
            <Blok judul="Cara membayar" ikon={Landmark} idJudul="iu-cara">
              {atur.caraBayar.transfer ? (
                <div className="space-y-1 rounded-lg bg-bg-surface-sunken p-3">
                  <p className="mt-caption text-text-muted">Transfer bank · {REKENING.bank}</p>
                  <p className="mt-heading-h4 break-all tabular-nums text-text-heading">{REKENING.nomor}</p>
                  <p className="mt-body-s text-text-secondary">a.n. {REKENING.atasNama}</p>
                  <Button varian="secondary" ukuran="s" ikonKiri={Copy} onClick={salin} className="mt-2">
                    Salin nomor
                  </Button>
                </div>
              ) : null}
              <ul className="mt-body-s space-y-2 text-text-secondary">
                {atur.caraBayar.qris ? (
                  <li className="flex gap-2">
                    <QrCode size={16} className="mt-0.5 shrink-0 text-text-muted" aria-hidden />
                    QRIS di sekretariat HMTI (C.108), jam 10.00–15.00
                  </li>
                ) : null}
                {atur.caraBayar.tunai ? (
                  <li className="flex gap-2">
                    <Banknote size={16} className="mt-0.5 shrink-0 text-text-muted" aria-hidden />
                    Tunai ke Bendahara — minta kuitansi
                  </li>
                ) : null}
              </ul>
              <p className="mt-caption text-text-muted">Verifikasi: {REKENING.verifikasi}. Setelah disetujui, status berubah otomatis dan kamu mendapat notifikasi.</p>
            </Blok>
          </div>
        </div>
      </KeadaanMuat>
      {unggah ? <ModalUnggahBukti buka={!!unggah} onTutup={() => setUnggah(null)} persona={w.persona.id} slug={w.slug} namaOrg={w.org.singkatan} tagihan={unggah} /> : null}
    </div>
  );
}
