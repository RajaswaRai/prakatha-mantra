"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { Check, Download, MessageCircle, MessagesSquare, UserCog, UserPlus, Users, X } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { BadgeStatus, ChipPeran } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ChipFilter, ChipPilihan, FilterBar } from "@/components/ui/Filter";
import { Field, Search, Select, Textarea } from "@/components/ui/Form";
import { Menu } from "@/components/ui/Menu";
import { Modal } from "@/components/ui/Modal";
import { Pagination, Tab } from "@/components/ui/Navigasi";
import { EmptyState, KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { SelDua, TabelData, type KolomTabel } from "@/components/ui/TabelData";
import { useToast } from "@/components/ui/Toast";
import { useWorkspace } from "@/components/shell/Workspace";
import { tanggalPendek } from "@/lib/format";
import { useMuat } from "@/services/inti";
import { aturPeranAnggota, putuskanPendaftar, useAnggota, useDivisi, usePendaftar, usePeran } from "@/services/workspace";
import type { Anggota, Pendaftar } from "@/data/workspace";
import { KepalaTab, keCsv, unduhTeks } from "./Bersama";

const PER_HALAMAN = 20;

/** S08d Direktori anggota · S09d Pendaftar + anggota (pengurus, ?tab=pendaftar). */
export function HalamanAnggota() {
  const w = useWorkspace();
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const pendaftar = usePendaftar(w.slug);
  const tinjau = w.pengurus || w.boleh("pendaftar");
  const tab = tinjau && sp.get("tab") === "pendaftar" ? "pendaftar" : "anggota";
  const baru = pendaftar.filter((p) => p.status === "menunggu" || p.status === "wawancara").length;

  return (
    <div className="space-y-5">
      <KepalaTab judul="Anggota" deskripsi={tinjau ? "Tinjau pendaftar, atur peran, dan pantau status keanggotaan." : `Direktori anggota ${w.org.singkatan}. Cari teman satu divisi atau pengurus.`} />
      {tinjau ? (
        <Tab
          label="Bagian anggota"
          aktif={tab}
          onPilih={(id) => router.replace(id === "pendaftar" ? `${pathname}?tab=pendaftar` : pathname, { scroll: false })}
          item={[
            { id: "anggota", label: "Anggota" },
            { id: "pendaftar", label: "Pendaftar", hitungan: baru ? `${baru} baru` : undefined },
          ]}
        />
      ) : null}
      {tab === "pendaftar" ? <DaftarPendaftar /> : <Direktori />}
    </div>
  );
}

function Direktori() {
  const w = useWorkspace();
  const toast = useToast();
  const { status, ulangi } = useMuat("anggota-" + w.slug);
  const anggota = useAnggota(w.slug);
  const [divisi] = useDivisi(w.slug);
  const { peran } = usePeran(w.slug);
  const [q, setQ] = useState("");
  const [fDivisi, setFDivisi] = useState<string[]>([]);
  const [fPeran, setFPeran] = useState<string[]>([]);
  const [fStatus, setFStatus] = useState<"aktif" | "semua">("aktif");
  const [hal, setHal] = useState(1);
  const [pesan, setPesan] = useState<Anggota | null>(null);
  const [ubahPeran, setUbahPeran] = useState<Anggota | null>(null);
  const bolehAtur = w.boleh("atur-peran-anggota");

  const hasil = useMemo(() => {
    const kata = q.trim().toLowerCase();
    return anggota.filter(
      (a) =>
        (fStatus === "semua" || a.status === "aktif") &&
        (!fDivisi.length || fDivisi.includes(a.divisi)) &&
        (!fPeran.length || fPeran.includes(a.peran)) &&
        (!kata || a.nama.toLowerCase().includes(kata) || a.nim.includes(kata)),
    );
  }, [anggota, q, fDivisi, fPeran, fStatus]);
  const total = Math.max(1, Math.ceil(hasil.length / PER_HALAMAN));
  const halaman = Math.min(hal, total);
  const tampil = hasil.slice((halaman - 1) * PER_HALAMAN, halaman * PER_HALAMAN);
  const warna = (n: string) => peran.find((p) => p.nama === n)?.warna ?? 0;

  const ekspor = () => {
    unduhTeks(
      `anggota-${w.slug}-2026-10-22.csv`,
      keCsv([["Nama", "NIM", "Angkatan", "Program studi", "Divisi", "Peran", "Status", "Iuran"], ...hasil.map((a) => [a.nama, a.nim, a.angkatan, a.prodi, a.divisi, a.peran, a.status, a.iuran])]),
    );
    toast({ judul: "Data anggota diekspor", isi: `${hasil.length} baris · format CSV`, jenis: "sukses" });
  };

  const kolom: KolomTabel<Anggota>[] = [
    {
      kunci: "nama",
      judul: "Nama · NIM",
      utama: true,
      render: (a) => (
        <div className="flex min-w-0 items-center gap-3">
          <Avatar nama={a.nama} ukuran="s" className="hidden md:inline-flex" />
          <SelDua judul={a.nama} sub={`${a.nim} · Angkatan ${a.angkatan}`} />
        </div>
      ),
    },
    { kunci: "divisi", judul: "Divisi", render: (a) => a.divisi },
    { kunci: "peran", judul: "Peran", render: (a) => <ChipPeran nama={a.peran} warna={warna(a.peran)} /> },
    ...(w.pengurus ? [{ kunci: "iuran", judul: "Iuran", sekunder: true, render: (a: Anggota) => <BadgeStatus grup="iuran" status={a.iuran} /> } as KolomTabel<Anggota>] : []),
    { kunci: "status", judul: "Status", status: true, lebar: "w-28", render: (a) => <BadgeStatus grup="keanggotaan" status={a.status} /> },
    {
      kunci: "aksi",
      judul: "Aksi",
      aksi: true,
      lebar: "w-32",
      render: (a) =>
        a.nama === w.persona.nama ? (
          <span className="mt-caption text-text-muted">Kamu</span>
        ) : (
          <div className="flex items-center gap-1">
            <Button varian="secondary" ukuran="s" ikonKiri={MessageCircle} onClick={() => setPesan(a)} aria-label={`Kirim pesan ke ${a.nama}`}>
              Pesan
            </Button>
            {bolehAtur && a.peran !== "Ketua" ? (
              <Menu label={`Aksi untuk ${a.nama}`} item={[{ label: "Atur peran", ikon: UserCog, onPilih: () => setUbahPeran(a) }]} />
            ) : null}
          </div>
        ),
    },
  ];

  return (
    <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar baris={6} />}>
      <div className="space-y-4">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center">
          <Search nilai={q} onUbah={(v) => (setQ(v), setHal(1))} label="Cari nama atau NIM" placeholder="Cari nama atau NIM…" className="lg:w-72" />
          <FilterBar className="flex-1">
            <ChipPilihan label="Divisi" opsi={["Pengurus inti", ...divisi.map((d) => d.nama)].map((d) => ({ nilai: d, label: d }))} terpilih={fDivisi} onUbah={(v) => (setFDivisi(v), setHal(1))} />
            <ChipPilihan label="Peran" opsi={peran.map((p) => ({ nilai: p.nama, label: p.nama }))} terpilih={fPeran} onUbah={(v) => (setFPeran(v), setHal(1))} />
            <ChipFilter aktif={fStatus === "semua"} onUbah={(v) => (setFStatus(v ? "semua" : "aktif"), setHal(1))}>
              Termasuk nonaktif & alumni
            </ChipFilter>
          </FilterBar>
          {w.pengurus ? (
            <Button varian="secondary" ikonKiri={Download} onClick={ekspor} disabled={!hasil.length}>
              Ekspor CSV
            </Button>
          ) : null}
        </div>
        <p className="mt-caption text-text-muted" aria-live="polite">
          {hasil.length} anggota{hasil.length > PER_HALAMAN ? ` · halaman ${halaman} dari ${total}` : ""}
        </p>
        <TabelData
          label={`Anggota ${w.org.singkatan}`}
          kolom={kolom}
          data={tampil}
          kunciBaris={(a) => a.id}
          barisTerpilih={(a) => a.nama === w.persona.nama}
          kosong={<EmptyState tipe="pencarian" ringkas judul="Tidak ada anggota yang cocok" isi="Coba kata kunci atau filter lain." />}
        />
        <Pagination halaman={halaman} total={total} onUbah={setHal} />
      </div>
      <ModalPesan a={pesan} onTutup={() => setPesan(null)} />
      <ModalAturPeran a={ubahPeran} onTutup={() => setUbahPeran(null)} />
    </KeadaanMuat>
  );
}

function ModalPesan({ a, onTutup }: { a: Anggota | null; onTutup: () => void }) {
  const toast = useToast();
  const [isi, setIsi] = useState("");
  const [galat, setGalat] = useState<string>();
  const [kirim, setKirim] = useState(false);
  if (!a) return null;
  const kirimkan = async () => {
    if (isi.trim().length < 2) return setGalat("Tulis pesan terlebih dahulu.");
    if (isi.length > 500) return setGalat("Pesan maksimal 500 karakter.");
    setKirim(true);
    await new Promise((r) => setTimeout(r, 400));
    setKirim(false);
    toast({ judul: `Pesan terkirim ke ${a.nama}`, isi: "Balasan muncul di notifikasimu (simulasi).", jenis: "sukses" });
    setIsi("");
    setGalat(undefined);
    onTutup();
  };
  return (
    <Modal
      buka={!!a}
      onTutup={onTutup}
      judul={`Kirim pesan ke ${a.nama}`}
      deskripsi={`${a.peran} · ${a.divisi}`}
      hpPenuh={false}
      kaki={
        <>
          <Button varian="secondary" onClick={onTutup}>
            Batal
          </Button>
          <Button ikonKiri={MessagesSquare} memuat={kirim} onClick={kirimkan}>
            Kirim pesan
          </Button>
        </>
      }
    >
      <Field label="Pesan" id="ps-isi" maks={500} panjang={isi.length} error={galat}>
        {(p) => <Textarea id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} rows={4} value={isi} onChange={(e) => setIsi(e.target.value)} placeholder="Halo, mau tanya soal…" />}
      </Field>
    </Modal>
  );
}

function ModalAturPeran({ a, onTutup }: { a: Anggota | null; onTutup: () => void }) {
  const w = useWorkspace();
  const toast = useToast();
  const { peran } = usePeran(w.slug);
  const [pilih, setPilih] = useState<string | null>(null);
  const [simpan, setSimpan] = useState(false);
  if (!a) return null;
  // Hanya peran di bawah peran sendiri (urutan daftar = hierarki, Ketua teratas).
  const posisiSaya = peran.findIndex((p) => p.nama === w.namaPeran);
  const opsi = peran.filter((_, i) => i > posisiSaya);
  const nilai = pilih ?? a.peran;
  const kirim = async () => {
    setSimpan(true);
    try {
      await aturPeranAnggota(w.slug, a.id, nilai);
      toast({ judul: "Peran diperbarui", isi: `${a.nama} kini ${nilai}.`, jenis: "sukses" });
      setPilih(null);
      onTutup();
    } finally {
      setSimpan(false);
    }
  };
  return (
    <Modal
      buka={!!a}
      onTutup={() => (setPilih(null), onTutup())}
      judul={`Atur peran ${a.nama}`}
      deskripsi="Kamu hanya bisa memberi peran di bawah peranmu sendiri."
      hpPenuh={false}
      kaki={
        <>
          <Button varian="secondary" onClick={onTutup}>
            Batal
          </Button>
          <Button memuat={simpan} onClick={kirim} disabled={nilai === a.peran}>
            Simpan peran
          </Button>
        </>
      }
    >
      <Field label="Peran" id="ap-peran" bantuan="Izin tiap peran diatur di Pengaturan · Peran.">
        {(p) => (
          <Select id={p.id} aria-describedby={p.describedBy} value={nilai} onChange={(e) => setPilih(e.target.value)}>
            {!opsi.some((o) => o.nama === a.peran) ? <option value={a.peran}>{a.peran} (saat ini)</option> : null}
            {opsi.map((o) => (
              <option key={o.id} value={o.nama}>
                {o.nama}
              </option>
            ))}
          </Select>
        )}
      </Field>
    </Modal>
  );
}

type SaringPendaftar = "aktif" | Pendaftar["status"];

function DaftarPendaftar() {
  const w = useWorkspace();
  const toast = useToast();
  const { status, ulangi } = useMuat("pendaftar-" + w.slug);
  const pendaftar = usePendaftar(w.slug);
  const [saring, setSaring] = useState<SaringPendaftar>("aktif");
  const [proses, setProses] = useState<string | null>(null);
  const [tolak, setTolak] = useState<Pendaftar | null>(null);
  const [detail, setDetail] = useState<Pendaftar | null>(null);
  const bolehPutus = w.boleh("pendaftar");

  const hasil = pendaftar.filter((p) => (saring === "aktif" ? p.status === "menunggu" || p.status === "wawancara" : p.status === saring));
  const hitung = (s: SaringPendaftar) => pendaftar.filter((p) => (s === "aktif" ? p.status === "menunggu" || p.status === "wawancara" : p.status === s)).length;

  const putuskan = async (p: Pendaftar, s: "diterima" | "ditolak" | "wawancara") => {
    setProses(p.id + s);
    try {
      await putuskanPendaftar(w.slug, p, s);
      toast({
        judul: s === "diterima" ? `${p.nama} diterima` : s === "wawancara" ? `Undangan wawancara terkirim ke ${p.nama}` : `Pengajuan ${p.nama} ditolak`,
        isi: s === "diterima" ? `Kini tampil di daftar anggota · Divisi ${p.divisi}.` : "Notifikasi terkirim ke akun pendaftar.",
        jenis: "sukses",
      });
      setTolak(null);
      setDetail(null);
    } finally {
      setProses(null);
    }
  };

  const labelStatus = (p: Pendaftar) =>
    p.status === "wawancara" ? (
      <BadgeStatus grup="rsvp" status="ragu" label="Wawancara" />
    ) : p.status === "diterima" ? (
      <BadgeStatus grup="keanggotaan" status="aktif" label="Diterima" />
    ) : p.status === "ditolak" ? (
      <BadgeStatus grup="pengajuan-organisasi" status="ditolak" />
    ) : (
      <BadgeStatus grup="keanggotaan" status="menunggu" />
    );

  const kolom: KolomTabel<Pendaftar>[] = [
    {
      kunci: "nama",
      judul: "Pendaftar",
      utama: true,
      render: (p) => (
        <button type="button" onClick={() => setDetail(p)} className="min-w-0 text-left hover:underline">
          <SelDua judul={p.nama} sub={`${p.nim} · Angkatan ${p.angkatan}`} />
        </button>
      ),
    },
    { kunci: "divisi", judul: "Divisi pilihan", render: (p) => p.divisi },
    { kunci: "alasan", judul: "Alasan", sekunder: true, render: (p) => <span className="line-clamp-2">{p.alasan}</span> },
    { kunci: "diajukan", judul: "Diajukan", lebar: "w-28", render: (p) => tanggalPendek(p.diajukan) },
    { kunci: "status", judul: "Status", status: true, lebar: "w-32", render: labelStatus },
    {
      kunci: "aksi",
      judul: "Aksi",
      aksi: true,
      lebar: "w-64",
      render: (p) =>
        bolehPutus && (p.status === "menunggu" || p.status === "wawancara") ? (
          <div className="flex flex-wrap gap-2">
            <Button ukuran="s" ikonKiri={Check} memuat={proses === p.id + "diterima"} onClick={() => putuskan(p, "diterima")} aria-label={`Terima ${p.nama}`}>
              Terima
            </Button>
            {p.status === "menunggu" ? (
              <Button ukuran="s" varian="secondary" memuat={proses === p.id + "wawancara"} onClick={() => putuskan(p, "wawancara")} aria-label={`Undang ${p.nama} wawancara`}>
                Wawancara
              </Button>
            ) : null}
            <Button ukuran="s" varian="ghost" ikonKiri={X} onClick={() => setTolak(p)} aria-label={`Tolak ${p.nama}`}>
              Tolak
            </Button>
          </div>
        ) : (
          <Button ukuran="s" varian="ghost" onClick={() => setDetail(p)}>
            Lihat
          </Button>
        ),
    },
  ];

  return (
    <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar baris={5} />}>
      <div className="space-y-4">
        <FilterBar>
          {(
            [
              ["aktif", "Perlu ditinjau"],
              ["wawancara", "Wawancara"],
              ["diterima", "Diterima"],
              ["ditolak", "Ditolak"],
            ] as [SaringPendaftar, string][]
          ).map(([s, l]) => (
            <ChipFilter key={s} aktif={saring === s} onUbah={() => setSaring(s)} hitungan={hitung(s)}>
              {l}
            </ChipFilter>
          ))}
        </FilterBar>
        <TabelData
          label="Pendaftar"
          kolom={kolom}
          data={hasil}
          kunciBaris={(p) => p.id}
          kosong={
            <EmptyState
              ikon={UserPlus}
              ringkas
              judul={saring === "aktif" ? "Semua pendaftar sudah ditinjau" : "Belum ada pendaftar di status ini"}
              isi={saring === "aktif" ? "Pendaftar baru muncul otomatis dari formulir pendaftaran." : undefined}
              aksi={saring === "aktif" && w.boleh("pengaturan") ? <Button varian="secondary" href={`${w.base}/settings/registration`}>Atur formulir pendaftaran</Button> : undefined}
            />
          }
        />
        <p className="mt-caption flex items-center gap-1.5 text-text-muted">
          <Users size={14} aria-hidden /> Pendaftar yang diterima langsung pindah ke tab Anggota dan menerima notifikasi.
        </p>
      </div>
      <Modal
        buka={!!tolak}
        onTutup={() => setTolak(null)}
        judul={`Tolak pengajuan ${tolak?.nama ?? ""}?`}
        deskripsi="Pendaftar menerima notifikasi dan bisa mengajukan lagi di periode berikutnya."
        hpPenuh={false}
        kaki={
          <>
            <Button varian="secondary" onClick={() => setTolak(null)}>
              Batal
            </Button>
            <Button varian="danger" memuat={!!tolak && proses === tolak.id + "ditolak"} onClick={() => tolak && putuskan(tolak, "ditolak")}>
              Tolak pengajuan
            </Button>
          </>
        }
      >
        <p className="mt-body-s text-text-secondary">Divisi pilihan: {tolak?.divisi}</p>
      </Modal>
      <Modal
        buka={!!detail}
        onTutup={() => setDetail(null)}
        judul={detail?.nama ?? "Pendaftar"}
        deskripsi={detail ? `${detail.nim} · ${detail.prodi} · Angkatan ${detail.angkatan}` : undefined}
        kaki={
          detail && bolehPutus && (detail.status === "menunggu" || detail.status === "wawancara") ? (
            <>
              <Button varian="secondary" onClick={() => setTolak(detail)}>
                Tolak
              </Button>
              <Button ikonKiri={Check} memuat={proses === detail.id + "diterima"} onClick={() => putuskan(detail, "diterima")}>
                Terima
              </Button>
            </>
          ) : undefined
        }
      >
        {detail ? (
          <dl className="mt-body-s space-y-3">
            <div>
              <dt className="text-text-muted">Status</dt>
              <dd className="mt-1">{labelStatus(detail)}</dd>
            </div>
            <div>
              <dt className="text-text-muted">Divisi pilihan</dt>
              <dd className="text-text-primary">{detail.divisi}</dd>
            </div>
            <div>
              <dt className="text-text-muted">Kenapa ingin bergabung?</dt>
              <dd className="whitespace-pre-line text-text-primary">{detail.alasan}</dd>
            </div>
            <div>
              <dt className="text-text-muted">Diajukan</dt>
              <dd className="text-text-primary">{tanggalPendek(detail.diajukan)}</dd>
            </div>
          </dl>
        ) : null}
      </Modal>
    </KeadaanMuat>
  );
}
