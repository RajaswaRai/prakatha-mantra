"use client";

import { useMemo, useState } from "react";
import { Download, FileText, Folder, FolderOpen, Upload } from "lucide-react";
import { BadgeStatus } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Field, Input, Radio, RingkasanError, Search, Select } from "@/components/ui/Form";
import { UnggahBerkas } from "@/components/ui/Lainnya";
import { Modal } from "@/components/ui/Modal";
import { EmptyState, KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { SelDua, TabelData, type KolomTabel } from "@/components/ui/TabelData";
import { useToast } from "@/components/ui/Toast";
import { useWorkspace } from "@/components/shell/Workspace";
import { tanggalPendek } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useMuat } from "@/services/inti";
import { nomorSuratBerikutnya, unggahDokumen, useDokumen } from "@/services/workspace";
import { FOLDER_DOKUMEN, type Dokumen } from "@/data/workspace";
import { KepalaTab } from "./Bersama";

/** S08f Dokumen anggota (privat tidak terlihat) · S09f semua folder, unggah, nomor surat otomatis, akses. */
export function HalamanDokumen() {
  const w = useWorkspace();
  const toast = useToast();
  const { status, ulangi } = useMuat("dokumen-" + w.slug);
  const semua = useDokumen(w.slug);
  const bolehUnggah = w.boleh("dokumen");
  const lihatPrivat = w.pengurus || bolehUnggah;
  const [folder, setFolder] = useState<string>("semua");
  const [q, setQ] = useState("");
  const [unggah, setUnggah] = useState(false);

  const terlihat = useMemo(() => semua.filter((d) => lihatPrivat || d.akses !== "privat"), [semua, lihatPrivat]);
  const folders = FOLDER_DOKUMEN.filter((f) => lihatPrivat || terlihat.some((d) => d.folder === f));
  const hasil = useMemo(() => {
    const kata = q.trim().toLowerCase();
    return terlihat
      .filter((d) => (folder === "semua" || d.folder === folder) && (!kata || d.nama.toLowerCase().includes(kata) || d.nomorSurat?.toLowerCase().includes(kata)))
      .sort((a, b) => b.diperbarui.localeCompare(a.diperbarui));
  }, [terlihat, folder, q]);

  const unduh = (d: Dokumen) => toast({ judul: "Unduhan dimulai", isi: `${d.nama} · ${d.ukuran} (simulasi — tidak ada berkas sungguhan).`, jenis: "info" });

  const kolom: KolomTabel<Dokumen>[] = [
    {
      kunci: "nama",
      judul: "Nama dokumen",
      utama: true,
      render: (d) => (
        <div className="flex min-w-0 items-center gap-3">
          <FileText size={18} className="hidden shrink-0 text-text-muted md:block" aria-hidden />
          <SelDua judul={<span title={d.nama}>{d.nama}</span>} sub={d.nomorSurat ? `No. ${d.nomorSurat}` : `${d.folder} · ${d.ukuran}`} />
        </div>
      ),
    },
    { kunci: "folder", judul: "Folder", sekunder: true, render: (d) => d.folder },
    { kunci: "diperbarui", judul: "Diperbarui", lebar: "w-28", render: (d) => tanggalPendek(d.diperbarui) },
    { kunci: "akses", judul: "Akses", status: true, lebar: "w-28", render: (d) => <BadgeStatus grup="dokumen" status={d.akses} /> },
    {
      kunci: "aksi",
      judul: "Aksi",
      aksi: true,
      lebar: "w-28",
      render: (d) => (
        <Button ukuran="s" varian="secondary" ikonKiri={Download} onClick={() => unduh(d)} aria-label={`Unduh ${d.nama}`}>
          Unduh
        </Button>
      ),
    },
  ];

  const tombolFolder = (id: string, label: string, n: number) => {
    const aktif = folder === id;
    const Ikon = aktif ? FolderOpen : Folder;
    return (
      <button
        key={id}
        type="button"
        aria-pressed={aktif}
        onClick={() => setFolder(id)}
        className={cn(
          "mt-body-s flex min-h-11 w-full shrink-0 items-center gap-2 rounded-md px-3 text-left whitespace-nowrap md:min-h-10",
          aktif ? "bg-bg-selected text-text-primary mt-body-s-strong" : "text-text-secondary hover:bg-bg-hover",
        )}
      >
        <Ikon size={16} aria-hidden className="shrink-0" />
        <span className="min-w-0 flex-1 truncate">{label}</span>
        <span className="mt-caption tabular-nums text-text-muted">{n}</span>
      </button>
    );
  };

  return (
    <div className="space-y-5">
      <KepalaTab
        judul="Dokumen"
        deskripsi={lihatPrivat ? "Semua folder organisasi, termasuk surat keluar & notulen pengurus." : "Dokumen yang dibagikan ke anggota. Dokumen privat pengurus tidak ditampilkan."}
        aksi={
          bolehUnggah ? (
            <Button ikonKiri={Upload} onClick={() => setUnggah(true)}>
              Unggah dokumen
            </Button>
          ) : undefined
        }
      />
      <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar baris={5} />}>
        <div className="grid gap-5 md:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)]">
          <nav aria-label="Folder dokumen" className="scroll-tipis -mx-4 flex gap-1 overflow-x-auto px-4 md:mx-0 md:flex-col md:overflow-visible md:px-0">
            {tombolFolder("semua", "Semua dokumen", terlihat.length)}
            {folders.map((f) => tombolFolder(f, f, terlihat.filter((d) => d.folder === f).length))}
          </nav>
          <div className="min-w-0 space-y-4">
            <Search nilai={q} onUbah={setQ} label="Cari dokumen" placeholder="Cari nama atau nomor surat…" className="md:max-w-sm" />
            <TabelData
              label="Daftar dokumen"
              kolom={kolom}
              data={hasil}
              kunciBaris={(d) => d.id}
              kosong={
                <EmptyState
                  ikon={FileText}
                  ringkas
                  tipe={q ? "pencarian" : undefined}
                  judul={q ? "Tidak ada dokumen yang cocok" : "Folder ini masih kosong"}
                  aksi={bolehUnggah && !q ? <Button onClick={() => setUnggah(true)}>Unggah dokumen</Button> : undefined}
                />
              }
            />
          </div>
        </div>
      </KeadaanMuat>
      {bolehUnggah ? <ModalUnggahDokumen buka={unggah} onTutup={() => setUnggah(false)} folderAwal={folder === "semua" ? FOLDER_DOKUMEN[0]! : folder} daftar={semua} /> : null}
    </div>
  );
}

function ModalUnggahDokumen({ buka, onTutup, folderAwal, daftar }: { buka: boolean; onTutup: () => void; folderAwal: string; daftar: Dokumen[] }) {
  const w = useWorkspace();
  const toast = useToast();
  const [berkas, setBerkas] = useState<string[]>([]);
  const [nama, setNama] = useState("");
  const [folder, setFolder] = useState(folderAwal);
  const [akses, setAkses] = useState<Dokumen["akses"]>("internal");
  const [galat, setGalat] = useState<{ id: string; pesan: string }[]>([]);
  const [simpan, setSimpan] = useState(false);
  const surat = folder === "Surat keluar";
  const nomor = nomorSuratBerikutnya(daftar);
  const err = (id: string) => galat.find((g) => g.id === id)?.pesan;

  const pilihBerkas = (b: string[]) => {
    setBerkas(b);
    if (b[0] && !nama) setNama(b[0]);
  };

  const kirim = async () => {
    const g: { id: string; pesan: string }[] = [];
    if (!berkas.length) g.push({ id: "ud-berkas", pesan: "Pilih berkas yang akan diunggah." });
    if (nama.trim().length < 3) g.push({ id: "ud-nama", pesan: "Isi nama dokumen." });
    if (nama.length > 100) g.push({ id: "ud-nama", pesan: "Nama dokumen maksimal 100 karakter." });
    setGalat(g);
    if (g.length) return;
    setSimpan(true);
    try {
      await unggahDokumen(w.slug, { nama: nama.trim(), ukuran: "—", folder, akses: surat ? "privat" : akses, nomorSurat: surat ? nomor : undefined });
      toast({ judul: "Dokumen diunggah", isi: surat ? `Nomor surat ${nomor} diberikan otomatis.` : `${nama.trim()} · folder ${folder}`, jenis: "sukses" });
      setBerkas([]);
      setNama("");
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
      judul="Unggah dokumen"
      kaki={
        <>
          <Button varian="secondary" onClick={onTutup}>
            Batal
          </Button>
          <Button ikonKiri={Upload} memuat={simpan} onClick={kirim}>
            Unggah
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <RingkasanError galat={galat} />
        <div id="ud-berkas">
          <UnggahBerkas label="Berkas" bantuan="PDF, DOCX, XLSX, JPG, atau PNG · maks. 10 MB" terima=".pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png" berkas={berkas} onUbah={pilihBerkas} error={err("ud-berkas")} />
        </div>
        <Field label="Nama dokumen" id="ud-nama" wajib maks={100} panjang={nama.length} error={err("ud-nama")}>
          {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={nama} onChange={(e) => setNama(e.target.value)} />}
        </Field>
        <Field label="Folder" id="ud-folder">
          {(p) => (
            <Select id={p.id} value={folder} onChange={(e) => setFolder(e.target.value)}>
              {FOLDER_DOKUMEN.map((f) => (
                <option key={f}>{f}</option>
              ))}
            </Select>
          )}
        </Field>
        {surat ? (
          <Field label="Nomor surat" id="ud-nomor" terkunci bantuan="Diberikan otomatis berurutan: urut/HMTI/bulan/tahun. Surat keluar selalu privat.">
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} value={nomor} readOnly />}
          </Field>
        ) : (
          <fieldset className="min-w-0">
            <legend className="mt-body-s-strong text-text-primary">Akses</legend>
            <Radio nama="ud-akses" nilai="privat" terpilih={akses === "privat"} onPilih={() => setAkses("privat")} label="Privat" keterangan="Hanya pengurus inti" />
            <Radio nama="ud-akses" nilai="internal" terpilih={akses === "internal"} onPilih={() => setAkses("internal")} label="Internal" keterangan="Semua anggota organisasi" />
            <Radio nama="ud-akses" nilai="publik" terpilih={akses === "publik"} onPilih={() => setAkses("publik")} label="Publik" keterangan="Bisa diunduh dari web organisasi" />
          </fieldset>
        )}
      </div>
    </Modal>
  );
}
