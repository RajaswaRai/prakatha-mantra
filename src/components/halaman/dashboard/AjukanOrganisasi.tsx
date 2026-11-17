"use client";

import { useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Building2, CheckCircle2, FileText, Info, Pencil, Save, Send, User, UserPlus, Users, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Avatar } from "@/components/ui/Avatar";
import { BadgeStatus } from "@/components/ui/Badge";
import { Field, Input, RingkasanError, Select, Textarea } from "@/components/ui/Form";
import { Kartu } from "@/components/ui/Kartu";
import { Riwayat, UnggahBerkas, type LangkahRiwayat } from "@/components/ui/Lainnya";
import { Breadcrumb } from "@/components/ui/Navigasi";
import { EmptyState } from "@/components/ui/Status";
import { useToast } from "@/components/ui/Toast";
import { IsiHalaman } from "@/components/shell/Mahasiswa";
import { usePersona } from "@/lib/persona";
import { useSimpanan } from "@/lib/store";
import { tanggalPendek } from "@/lib/format";
import { ajukanOrganisasi, usePengajuanOrganisasi, type PengajuanOrganisasi } from "@/services/mahasiswa";
import { KATEGORI_NAMA, type Kategori } from "@/data/organisasi";
import type { Persona } from "@/data/persona";

const MIN_PENDIRI = 10;
const TEMAN_DEMO = ["Sinta Puspita", "Dewi Hapsari", "Gilang Wibowo", "Mira Fauziah", "Teguh Ardiansyah", "Bima Nugraha", "Hana Lestari", "Yoga Pratama", "Laras Ayuningtyas"];

interface Draf {
  nama: string;
  singkatan: string;
  jenis: string;
  kategori: string;
  lingkup: string;
  deskripsi: string;
  pembina: string;
  pendiri: string[];
  adart: string[];
  surat: string[];
}

const drafKosong = (p: Persona): Draf => ({
  nama: "",
  singkatan: "",
  jenis: "Komunitas",
  kategori: "teknologi",
  lingkup: "Universitas",
  deskripsi: "",
  pembina: "",
  pendiri: [p.nama, ...TEMAN_DEMO],
  adart: [],
  surat: [],
});

/** S11 · Ajukan organisasi baru → S11b · Pengajuan terkirim (status). */
export function AjukanOrganisasi() {
  const { persona } = usePersona();
  const sp = useSearchParams();
  const daftar = usePengajuanOrganisasi(persona?.id);
  const idStatus = sp.get("status");
  const ubah = sp.get("ubah");
  if (!persona) return null;
  const tampil = idStatus ? daftar.find((x) => x.id === idStatus) : undefined;
  const diubah = ubah ? daftar.find((x) => x.id === ubah) : undefined;

  return (
    <IsiHalaman lebar="7xl">
      <Breadcrumb item={[{ label: "Organisasi", href: "/dashboard/organization" }, { label: tampil ? "Status pengajuan" : "Ajukan organisasi baru" }]} />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_360px]">
        <div className="min-w-0">
          {idStatus ? (
            tampil ? (
              <Terkirim x={tampil} />
            ) : (
              <EmptyState judul="Pengajuan tidak ditemukan" isi="Mungkin sudah dihapus dari perangkat ini." aksi={<Button href="/dashboard/create-organization">Ajukan organisasi baru</Button>} />
            )
          ) : (
            <Formulir key={diubah?.id ?? "baru"} p={persona} lama={diubah} />
          )}
        </div>
        <Kartu as="aside" aria-labelledby="h-alur" className="h-fit space-y-4 p-5">
          <h2 id="h-alur" className="mt-heading-h4 text-text-heading">
            Alur persetujuan
          </h2>
          <Riwayat langkah={alur(tampil)} />
        </Kartu>
      </div>
    </IsiHalaman>
  );
}

function alur(x?: PengajuanOrganisasi): LangkahRiwayat[] {
  return [
    { judul: "Kirim pengajuan", ket: "Data dasar, pendiri, dan dokumen", waktu: x ? `Selesai · ${tanggalPendek(x.diajukan)}` : "Sekarang", status: x ? "selesai" : "aktif" },
    {
      judul: "Ditinjau Pusat Kemahasiswaan",
      ket: "Bisa diminta revisi dokumen",
      waktu: x ? "Sedang berjalan · ±5 hari kerja" : "±5 hari kerja",
      status: x ? (x.status === "ditolak" ? "gagal" : x.status === "disetujui" ? "selesai" : "aktif") : "menunggu",
    },
    { judul: "Disetujui & tampil di Mantra", ket: "Web organisasi & dashboard pengurus aktif", waktu: "Setelah disetujui", status: x?.status === "disetujui" ? "selesai" : "menunggu" },
  ];
}

function Formulir({ p, lama }: { p: Persona; lama?: PengajuanOrganisasi }) {
  const toast = useToast();
  const router = useRouter();
  const pathname = usePathname();
  const [draf, aturDraf] = useSimpanan<Draf | null>("draf-organisasi:" + p.id, null);
  const [d, setD] = useState<Draf>(() =>
    lama
      ? { ...drafKosong(p), nama: lama.nama, singkatan: lama.singkatan, jenis: lama.jenis, kategori: lama.kategori, lingkup: lama.lingkup ?? "Universitas", deskripsi: lama.deskripsi, pembina: lama.pembina ?? "", pendiri: lama.pendiri, adart: lama.berkas.slice(0, 1), surat: lama.berkas.slice(1, 2) }
      : (draf ?? drafKosong(p)),
  );
  const [nim, setNim] = useState("");
  const [galatNim, setGalatNim] = useState("");
  const [galat, setGalat] = useState<{ id: string; pesan: string }[]>([]);
  const [kirim, setKirim] = useState(false);
  const err = (id: string) => galat.find((g) => g.id === id)?.pesan;
  const ubah = <K extends keyof Draf>(k: K, v: Draf[K]) => setD((s) => ({ ...s, [k]: v }));

  const undang = () => {
    const n = nim.trim();
    if (!/^\d{10}$/.test(n)) return setGalatNim("NIM terdiri dari 10 angka.");
    const label = `Mahasiswa NIM ${n}`;
    if (d.pendiri.includes(label)) return setGalatNim("NIM ini sudah diundang.");
    ubah("pendiri", [...d.pendiri, label]);
    setNim("");
    setGalatNim("");
    toast({ judul: "Undangan dikirim", isi: `Email undangan terkirim ke NIM ${n} (simulasi).`, jenis: "sukses" });
  };

  const simpanDraf = () => {
    aturDraf(d);
    toast({ judul: "Draf disimpan", isi: "Kamu bisa melanjutkan kapan saja dari perangkat ini.", jenis: "sukses" });
  };

  const kirimkan = async () => {
    const g: { id: string; pesan: string }[] = [];
    if (d.nama.trim().length < 5) g.push({ id: "ao-nama", pesan: "Isi nama organisasi (minimal 5 huruf)." });
    if (!/^[A-Za-z]{2,6}$/.test(d.singkatan.trim())) g.push({ id: "ao-singkatan", pesan: "Singkatan 2–6 huruf tanpa spasi." });
    if (d.deskripsi.trim().length < 30) g.push({ id: "ao-deskripsi", pesan: "Jelaskan deskripsi & tujuan minimal 30 karakter." });
    if (d.deskripsi.length > 500) g.push({ id: "ao-deskripsi", pesan: "Deskripsi maksimal 500 karakter." });
    if (!d.pembina.trim()) g.push({ id: "ao-pembina", pesan: "Isi nama dosen pembina." });
    if (d.pendiri.length < MIN_PENDIRI) g.push({ id: "ao-nim", pesan: `Anggota pendiri minimal ${MIN_PENDIRI} mahasiswa aktif.` });
    if (!d.adart.length) g.push({ id: "ao-adart", pesan: "Unggah AD/ART organisasi (PDF)." });
    if (!d.surat.length) g.push({ id: "ao-surat", pesan: "Unggah surat persetujuan dosen pembina." });
    setGalat(g);
    if (g.length) {
      requestAnimationFrame(() => document.querySelector<HTMLElement>("#ringkasan-ao [role='alert']")?.focus());
      return;
    }
    setKirim(true);
    try {
      const x = await ajukanOrganisasi(
        {
          persona: p.id,
          nama: d.nama.trim(),
          singkatan: d.singkatan.trim().toUpperCase(),
          jenis: d.jenis,
          kategori: d.kategori,
          lingkup: d.lingkup,
          deskripsi: d.deskripsi.trim(),
          pembina: d.pembina.trim(),
          pendiri: d.pendiri,
          berkas: [...d.adart, ...d.surat],
        },
        lama?.id,
      );
      aturDraf(null);
      toast({ judul: lama ? "Pengajuan diperbarui" : "Pengajuan terkirim", isi: "Pusat Kemahasiswaan meninjau dalam 5 hari kerja.", jenis: "sukses" });
      router.replace(`${pathname}?status=${x.id}`);
    } catch {
      toast({ judul: "Pengajuan gagal dikirim", isi: "Periksa koneksi lalu coba lagi.", jenis: "galat" });
    } finally {
      setKirim(false);
    }
  };

  return (
    <Kartu as="section" aria-labelledby="h-form-org" className="space-y-5 p-5 md:p-8">
      <div className="space-y-2">
        <h1 id="h-form-org" className="mt-display-m text-text-heading-display">
          {lama ? "Ubah pengajuan organisasi" : "Ajukan organisasi baru"}
        </h1>
        <p className="mt-body-m text-text-secondary">
          Isi data dasar saja. Setelah disetujui Pusat Kemahasiswaan, kamu bisa mengatur pengurus, peran, dan divisi dari dashboard organisasi.
        </p>
      </div>
      <div id="ringkasan-ao">
        <RingkasanError galat={galat} />
      </div>
      <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_200px]">
        <Field label="Nama organisasi" id="ao-nama" wajib bantuan="Nama resmi yang tampil di Mantra" error={err("ao-nama")}>
          {(f) => <Input id={f.id} aria-describedby={f.describedBy} invalid={f.invalid} value={d.nama} onChange={(e) => ubah("nama", e.target.value)} placeholder="Contoh: Komunitas Desain Produk Nusantara" />}
        </Field>
        <Field label="Singkatan" id="ao-singkatan" wajib bantuan="Maks. 6 huruf" error={err("ao-singkatan")}>
          {(f) => <Input id={f.id} aria-describedby={f.describedBy} invalid={f.invalid} value={d.singkatan} maxLength={6} onChange={(e) => ubah("singkatan", e.target.value.toUpperCase())} />}
        </Field>
      </div>
      <div className="grid gap-4 md:grid-cols-3">
        <Field label="Jenis" id="ao-jenis" wajib>
          {(f) => (
            <Select id={f.id} value={d.jenis} onChange={(e) => ubah("jenis", e.target.value)}>
              {["Komunitas", "UKM", "HIMA"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Kategori" id="ao-kategori" wajib>
          {(f) => (
            <Select id={f.id} value={d.kategori} onChange={(e) => ubah("kategori", e.target.value)}>
              {(Object.keys(KATEGORI_NAMA) as Kategori[]).map((k) => (
                <option key={k} value={k}>
                  {KATEGORI_NAMA[k]}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Lingkup" id="ao-lingkup" wajib>
          {(f) => (
            <Select id={f.id} value={d.lingkup} onChange={(e) => ubah("lingkup", e.target.value)}>
              {["Universitas", "Fakultas", "Program studi"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <Field label="Deskripsi & tujuan" id="ao-deskripsi" wajib maks={500} panjang={d.deskripsi.length} error={err("ao-deskripsi")}>
        {(f) => <Textarea id={f.id} aria-describedby={f.describedBy} invalid={f.invalid} rows={4} value={d.deskripsi} onChange={(e) => ubah("deskripsi", e.target.value)} />}
      </Field>
      <Field label="Dosen pembina" id="ao-pembina" wajib bantuan="Pembina menyetujui lewat surat yang diunggah di bawah" error={err("ao-pembina")}>
        {(f) => <Input id={f.id} aria-describedby={f.describedBy} invalid={f.invalid} value={d.pembina} onChange={(e) => ubah("pembina", e.target.value)} />}
      </Field>

      <fieldset className="space-y-3">
        <legend className="mt-body-s-strong text-text-primary">
          Anggota pendiri · {d.pendiri.length} dari minimal {MIN_PENDIRI} mahasiswa aktif
        </legend>
        <ul className="flex flex-wrap gap-2">
          {d.pendiri.map((n, i) => (
            <li key={n} className="inline-flex items-center gap-1.5 rounded-full border border-border-default py-1 pl-1 pr-1.5">
              <Avatar nama={n.startsWith("Mahasiswa NIM") ? "M N" : n} ukuran="xs" />
              <span className="mt-caption text-text-primary">
                {n}
                {i === 0 ? " (kamu)" : ""}
              </span>
              {i > 0 ? (
                <button
                  type="button"
                  aria-label={`Hapus ${n} dari pendiri`}
                  onClick={() => ubah("pendiri", d.pendiri.filter((x) => x !== n))}
                  className="relative inline-flex size-6 items-center justify-center rounded-full text-text-muted after:absolute after:-inset-2.5 after:content-[''] hover:bg-bg-hover hover:text-text-primary md:after:hidden"
                >
                  <X size={14} aria-hidden />
                </button>
              ) : null}
            </li>
          ))}
        </ul>
        <div className="flex flex-col gap-2 md:flex-row md:items-start">
          <Field label="Undang lewat NIM" id="ao-nim" bantuan="Undangan dikirim ke email kampus mereka" error={galatNim || err("ao-nim")} className="flex-1">
            {(f) => (
              <Input
                id={f.id}
                aria-describedby={f.describedBy}
                invalid={f.invalid}
                inputMode="numeric"
                maxLength={10}
                placeholder="Contoh: 2410511077"
                value={nim}
                onChange={(e) => setNim(e.target.value.replace(/\D/g, ""))}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    undang();
                  }
                }}
              />
            )}
          </Field>
          <Button varian="secondary" ikonKiri={UserPlus} onClick={undang} className="md:mt-7">
            Undang
          </Button>
        </div>
      </fieldset>

      <div className="grid gap-4 md:grid-cols-2">
        <div id="ao-adart">
          <UnggahBerkas label="AD/ART organisasi (PDF)" bantuan="PDF · maks. 5 MB" terima=".pdf" berkas={d.adart} onUbah={(b) => ubah("adart", b)} error={err("ao-adart")} />
        </div>
        <div id="ao-surat">
          <UnggahBerkas label="Surat persetujuan dosen pembina" berkas={d.surat} onUbah={(b) => ubah("surat", b)} error={err("ao-surat")} />
        </div>
      </div>

      <div className="flex gap-3 rounded-lg border border-status-info-border bg-status-info-bg p-4 text-status-info-text">
        <Info size={18} className="mt-0.5 shrink-0 text-status-info-icon" aria-hidden />
        <p className="mt-body-s">Pengurus, peran, dan divisi belum perlu diisi. Semuanya diatur setelah organisasi disetujui, langsung dari dashboard organisasi.</p>
      </div>

      <div className="flex flex-col gap-2 md:flex-row">
        <Button ikonKanan={Send} memuat={kirim} onClick={kirimkan}>
          {lama ? "Kirim perubahan" : "Kirim pengajuan"}
        </Button>
        {!lama ? (
          <Button varian="secondary" ikonKiri={Save} onClick={simpanDraf}>
            Simpan draf
          </Button>
        ) : (
          <Button varian="secondary" href={`${pathname}?status=${lama.id}`}>
            Batal
          </Button>
        )}
      </div>
    </Kartu>
  );
}

function Terkirim({ x }: { x: PengajuanOrganisasi }) {
  const baris: [typeof Building2, string, string][] = [
    [Building2, "Jenis & lingkup", `${x.jenis} · tingkat ${(x.lingkup ?? "Universitas").toLowerCase()} · kategori ${KATEGORI_NAMA[x.kategori as Kategori] ?? x.kategori}`],
    [User, "Dosen pembina", x.pembina ?? "—"],
    [Users, "Anggota pendiri", `${x.pendiri.length} mahasiswa aktif`],
    [FileText, "Dokumen", x.berkas.join(" · ") || "—"],
  ];
  return (
    <Kartu as="section" aria-labelledby="h-terkirim" className="space-y-5 p-5 md:p-8">
      <span className="inline-flex size-14 items-center justify-center rounded-full bg-status-success-bg">
        <CheckCircle2 size={28} className="text-status-success-icon" aria-hidden />
      </span>
      <h1 id="h-terkirim" className="mt-heading-h1 text-text-heading">
        Pengajuan &ldquo;{x.nama}&rdquo; terkirim
      </h1>
      <p className="mt-body-l text-text-secondary">Pusat Kemahasiswaan meninjau dalam 5 hari kerja. Kalau ada yang perlu direvisi, kamu dapat notifikasi dan email.</p>
      <BadgeStatus grup="pengajuan-organisasi" status={x.status} />
      <dl className="space-y-4">
        {baris.map(([I, l, v]) => (
          <div key={l} className="flex items-start gap-3">
            <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-md bg-bg-surface-sunken text-text-secondary">
              <I size={18} aria-hidden />
            </span>
            <div className="min-w-0">
              <dt className="mt-caption text-text-muted">{l}</dt>
              <dd className="mt-body-m-strong break-words text-text-primary">{v}</dd>
            </div>
          </div>
        ))}
      </dl>
      <div className="flex flex-col gap-2 md:flex-row">
        <Button href="/dashboard" ikonKanan={ArrowRight}>
          Ke beranda
        </Button>
        {x.status === "diajukan" || x.status === "revisi" ? (
          <Button href={`/dashboard/create-organization?ubah=${x.id}`} varian="secondary" ikonKiri={Pencil}>
            Ubah pengajuan
          </Button>
        ) : null}
      </div>
    </Kartu>
  );
}
