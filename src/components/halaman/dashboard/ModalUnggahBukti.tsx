"use client";

import { useState } from "react";
import { Send } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Field, Input, RingkasanError, Textarea } from "@/components/ui/Form";
import { UnggahBerkas } from "@/components/ui/Lainnya";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { rupiah, tanggalPendek } from "@/lib/format";
import { HARI_INI_ISO } from "@/lib/hariIni";
import { kirimBuktiIuran, namaBulanTagihan } from "@/services/workspace";
import { REKENING, type TagihanIuran } from "@/data/workspace";
import type { IdPersona } from "@/data/persona";

/**
 * Pop-up unggah bukti bayar iuran (S01 · tagihan, S08 · Iuran saya).
 * Hanya nama berkas yang disimpan (demo, tanpa server). Rekening yang tampil adalah placeholder.
 */
export function ModalUnggahBukti({
  buka,
  onTutup,
  persona,
  slug,
  namaOrg,
  tagihan,
}: {
  buka: boolean;
  onTutup: () => void;
  persona: IdPersona;
  slug: string;
  namaOrg: string;
  tagihan: TagihanIuran | null;
}) {
  const toast = useToast();
  const sisa = tagihan ? tagihan.nominal - tagihan.dibayar : 0;
  const [nominal, setNominal] = useState(String(sisa || ""));
  const [tanggal, setTanggal] = useState(HARI_INI_ISO);
  const [berkas, setBerkas] = useState<string[]>([]);
  const [catatan, setCatatan] = useState("");
  const [galat, setGalat] = useState<{ id: string; pesan: string }[]>([]);
  const [kirim, setKirim] = useState(false);
  const [tagihanLama, setTagihanLama] = useState(tagihan?.id);

  // Reset isian saat tagihan berganti (pola "sesuaikan state saat props berubah", tanpa effect).
  if (tagihan?.id !== tagihanLama) {
    setTagihanLama(tagihan?.id);
    setNominal(String(sisa || ""));
    setTanggal(HARI_INI_ISO);
    setBerkas([]);
    setCatatan("");
    setGalat([]);
  }

  const err = (id: string) => galat.find((g) => g.id === id)?.pesan;

  const kirimkan = async () => {
    if (!tagihan) return;
    const n = Number(nominal.replace(/\D/g, ""));
    const g: { id: string; pesan: string }[] = [];
    if (!n) g.push({ id: "ub-nominal", pesan: "Isi nominal yang kamu transfer." });
    else if (n > sisa) g.push({ id: "ub-nominal", pesan: `Nominal melebihi sisa tagihan (${rupiah(sisa)}).` });
    if (!tanggal) g.push({ id: "ub-tanggal", pesan: "Pilih tanggal transfer." });
    else if (tanggal > HARI_INI_ISO) g.push({ id: "ub-tanggal", pesan: "Tanggal transfer tidak boleh setelah hari ini." });
    if (!berkas.length) g.push({ id: "ub-berkas", pesan: "Unggah foto atau PDF bukti transfer." });
    setGalat(g);
    if (g.length) return;
    setKirim(true);
    try {
      await kirimBuktiIuran(persona, slug, { tagihanId: tagihan.id, nominal: n, tanggalTransfer: tanggal, berkas: berkas[0]!, catatan: catatan || undefined });
      toast({ judul: "Bukti bayar terkirim", isi: "Statusmu kini “Menunggu verifikasi”. Bendahara memeriksa dalam 1–2 hari kerja.", jenis: "sukses" });
      onTutup();
    } catch {
      toast({ judul: "Bukti bayar gagal dikirim", isi: "Periksa koneksi lalu coba lagi.", jenis: "galat" });
    } finally {
      setKirim(false);
    }
  };

  return (
    <Modal
      buka={buka && !!tagihan}
      onTutup={onTutup}
      judul="Unggah bukti bayar"
      deskripsi={`Iuran ${namaOrg}`}
      kaki={
        <>
          <Button varian="secondary" onClick={onTutup}>
            Batal
          </Button>
          <Button ikonKiri={Send} memuat={kirim} onClick={kirimkan}>
            Kirim bukti bayar
          </Button>
        </>
      }
    >
      {tagihan ? (
        <div className="space-y-4">
          <RingkasanError galat={galat} />
          <div className="rounded-lg bg-bg-surface-sunken p-4">
            <p className="mt-body-m-strong text-text-primary">
              Iuran {namaOrg} · {namaBulanTagihan(tagihan.bulan)}
            </p>
            <p className="mt-caption text-text-secondary">
              Tagihan {rupiah(tagihan.nominal)}
              {tagihan.dibayar ? ` · sudah dibayar ${rupiah(tagihan.dibayar)}` : ""} · jatuh tempo {tanggalPendek(tagihan.jatuhTempo)}
            </p>
            <p className="mt-caption mt-2 text-text-secondary">
              Transfer ke {REKENING.bank} {REKENING.nomor} a.n. {REKENING.atasNama}
            </p>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nominal dibayar" id="ub-nominal" wajib bantuan="Boleh sebagian; sisa tetap tercatat" error={err("ub-nominal")}>
              {(p) => (
                <Input
                  id={p.id}
                  aria-describedby={p.describedBy}
                  invalid={p.invalid}
                  inputMode="numeric"
                  value={nominal ? rupiah(Number(nominal.replace(/\D/g, "")) || 0) : ""}
                  onChange={(e) => setNominal(e.target.value.replace(/\D/g, ""))}
                />
              )}
            </Field>
            <Field label="Tanggal transfer" id="ub-tanggal" wajib error={err("ub-tanggal")}>
              {(p) => (
                <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} type="date" max={HARI_INI_ISO} value={tanggal} onChange={(e) => setTanggal(e.target.value)} />
              )}
            </Field>
          </div>
          <div id="ub-berkas">
            <UnggahBerkas label="Bukti transfer" berkas={berkas} onUbah={setBerkas} bantuan="Foto atau PDF · maks. 5 MB" error={err("ub-berkas")} />
          </div>
          <Field label="Catatan untuk bendahara (opsional)" id="ub-catatan" maks={200} panjang={catatan.length}>
            {(p) => <Textarea id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} rows={2} value={catatan} onChange={(e) => setCatatan(e.target.value)} />}
          </Field>
          <p className="mt-caption text-text-secondary">Bendahara akan memverifikasi dalam 1–2 hari kerja. Statusmu berubah menjadi &ldquo;Menunggu verifikasi&rdquo;.</p>
        </div>
      ) : null}
    </Modal>
  );
}
