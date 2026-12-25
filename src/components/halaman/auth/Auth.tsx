"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ArrowRight, Info, Lock, ShieldCheck } from "lucide-react";
import { Button, TombolGoogle } from "@/components/ui/Button";
import { Avatar, Foto } from "@/components/ui/Avatar";
import { Badge } from "@/components/ui/Badge";
import { Checkbox, Field, Input, RingkasanError, Select } from "@/components/ui/Form";
import { Riwayat } from "@/components/ui/Lainnya";
import { Logo } from "@/components/ui/Lainnya";
import { Modal } from "@/components/ui/Modal";
import { useToast } from "@/components/ui/Toast";
import { usePersona, tujuanAman } from "@/lib/persona";
import { useSimpanan } from "@/lib/store";
import { jeda } from "@/lib/format";
import { cn } from "@/lib/utils";
import { DAFTAR_PERSONA, PERSONA, PRODI, type IdPersona } from "@/data/persona";
import { ORGANISASI } from "@/data/organisasi";

/* ---------- Kerangka auth (AUTH_SHELL) ---------- */

export function ShellAuth({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh bg-bg-page xl:grid xl:grid-cols-[600px_minmax(0,1fr)]">
      <aside className="hidden flex-col gap-6 bg-bg-hero px-14 py-12 xl:flex">
        <Logo />
        <Foto rasio="4/3" keterangan="Mahasiswa mengisi formulir pendaftaran UKM saat Expo Organisasi" className="rounded-2xl" />
        <blockquote className="space-y-2">
          <p className="mt-artikel-kutipan text-text-heading-display">
            &ldquo;Dulu daftar ulang UKM harus isi formulir tiap tahun. Sekarang cukup sekali.&rdquo;
          </p>
          <footer className="mt-caption text-text-secondary">— Salsabila, anggota KSR PMI Unit</footer>
        </blockquote>
      </aside>
      <div className="flex min-h-dvh flex-col">
        <div className="px-4 py-4 md:px-8 xl:hidden">
          <Logo sub={false} ukuran={28} />
        </div>
        <main id="konten-utama" className="flex flex-1 items-start justify-center px-4 pb-10 pt-4 md:px-8 md:pt-12 xl:items-center xl:px-16">
          <div className="w-full max-w-[420px] space-y-5">{children}</div>
        </main>
      </div>
    </div>
  );
}

const CatatanSimulasi = () => (
  <p className="mt-caption flex items-start gap-2 rounded-md bg-bg-surface-sunken p-3 text-text-secondary">
    <Info size={14} className="mt-0.5 shrink-0" aria-hidden />
    Mode demo: tombol Google hanya memilih persona contoh. Tidak ada login Google sungguhan dan tidak ada data yang dikirim.
  </p>
);

/** Modal pemilih persona — pengganti layar "Pilih akun Google". */
function PemilihPersona({
  buka,
  onTutup,
  onPilih,
  hanya,
  judul = "Pilih akun Google (simulasi)",
}: {
  buka: boolean;
  onTutup: () => void;
  onPilih: (id: IdPersona) => void;
  hanya?: IdPersona[];
  judul?: string;
}) {
  const daftar = DAFTAR_PERSONA.filter((p) => !hanya || hanya.includes(p.id));
  return (
    <Modal buka={buka} onTutup={onTutup} judul={judul} deskripsi="Akun contoh untuk mencoba Mantra dari sudut pandang berbeda." hpPenuh={false}>
      <ul className="space-y-2">
        {daftar.map((p) => (
          <li key={p.id}>
            <button
              type="button"
              onClick={() => onPilih(p.id)}
              className="flex w-full items-center gap-3 rounded-lg border border-border-default p-3 text-left transition-colors hover:bg-bg-hover"
            >
              <Avatar nama={p.nama} />
              <span className="min-w-0 flex-1">
                <span className="mt-body-m-strong block text-text-primary">{p.nama}</span>
                <span className="mt-caption block truncate text-text-secondary">{p.email}</span>
                <span className="mt-caption block text-text-muted">{p.deskripsi}</span>
              </span>
              <ArrowRight size={18} className="shrink-0 text-text-link" aria-hidden />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-4">
        <CatatanSimulasi />
      </div>
    </Modal>
  );
}

/** Nama organisasi dari ?next=/dashboard/organization/<slug>?gabung=1 untuk pesan konteks. */
function orgDariNext(next: string | null) {
  if (!next || !next.includes("gabung=1")) return null;
  const m = next.match(/\/organization\/([^/?#]+)/);
  return m ? ORGANISASI.find((o) => o.slug === m[1]) ?? null : null;
}

/* ---------- P04 · Masuk ---------- */

export function HalamanMasuk() {
  const sp = useSearchParams();
  const next = sp.get("next");
  const tujuan = tujuanAman(next);
  const org = orgDariNext(next);
  const { persona, masuk } = usePersona();
  const router = useRouter();
  const toast = useToast();
  const [buka, setBuka] = useState(false);
  const pilih = (id: IdPersona) => {
    masuk(id);
    setBuka(false);
    toast({ judul: `Masuk sebagai ${PERSONA[id].nama}`, jenis: "sukses" });
    router.replace(tujuan);
  };
  return (
    <>
      {org ? (
        <div className="mt-body-s flex items-start gap-2.5 rounded-lg border border-status-info-border bg-status-info-bg p-3.5 text-status-info-text">
          <Info size={18} className="mt-0.5 shrink-0 text-status-info-icon" aria-hidden />
          Masuk untuk bergabung dengan {org.singkatan}. Setelah masuk, formulir pendaftaran langsung terbuka sebagai pop-up.
        </div>
      ) : null}
      <h1 className="mt-display-m text-text-heading-display">Masuk ke Mantra</h1>
      <p className="mt-body-m text-text-secondary">Pakai akun Google kampusmu. Tidak perlu membuat kata sandi.</p>
      {persona ? (
        <div className="flex items-center gap-3 rounded-lg border border-border-default bg-bg-surface p-3">
          <Avatar nama={persona.nama} />
          <div className="min-w-0 flex-1">
            <p className="mt-body-s-strong text-text-primary">Kamu masuk sebagai {persona.nama}</p>
            <p className="mt-caption truncate text-text-muted">{persona.email}</p>
          </div>
          <Button href={tujuan} ukuran="s">
            Lanjut
          </Button>
        </div>
      ) : null}
      <TombolGoogle onClick={() => setBuka(true)}>{persona ? "Ganti akun Google" : "Masuk dengan Google"}</TombolGoogle>
      <p className="mt-caption flex items-start gap-2 text-text-muted">
        <Lock size={14} className="mt-0.5 shrink-0" aria-hidden />
        Mantra hanya membaca nama dan email kampusmu dari Google.
      </p>
      <p className="mt-body-s flex flex-wrap items-center justify-center gap-1.5 border-t border-border-subtle pt-4 text-text-secondary">
        Belum punya akun?
        <Link href={next ? `/register?next=${encodeURIComponent(next)}` : "/register"} className="mt-body-s-strong inline-flex min-h-11 items-center rounded-sm text-text-link hover:underline md:min-h-0">
          Daftar dengan Google
        </Link>
      </p>
      <CatatanSimulasi />
      <PemilihPersona buka={buka} onTutup={() => setBuka(false)} onPilih={pilih} />
    </>
  );
}

/* ---------- P06 · Daftar (pilih akun Google) ---------- */

export function HalamanDaftar() {
  const sp = useSearchParams();
  const next = sp.get("next");
  const router = useRouter();
  const [buka, setBuka] = useState(false);
  const lanjut = () => {
    setBuka(false);
    router.push(next ? `/create-account?next=${encodeURIComponent(next)}` : "/create-account");
  };
  return (
    <>
      <h1 className="mt-display-m text-text-heading-display">Buat akun mahasiswa</h1>
      <p className="mt-body-m text-text-secondary">Daftar cukup dengan akun Google kampus. Setelah itu kamu hanya melengkapi NIM dan program studi.</p>
      <TombolGoogle onClick={() => setBuka(true)}>Daftar dengan Google</TombolGoogle>
      <div className="rounded-xl border border-border-default bg-bg-surface p-4">
        <Riwayat
          langkah={[
            { judul: "Pilih akun Google kampus", ket: "Email kampus aktif", waktu: "Sekarang", status: "aktif" },
            { judul: "Lengkapi data mahasiswa", ket: "Nama, NIM, program studi, angkatan", waktu: "± 1 menit", status: "menunggu" },
            { judul: "Selesai", ket: "Kembali ke organisasi yang kamu buka", waktu: "Langsung", status: "menunggu" },
          ]}
        />
      </div>
      <p className="mt-body-s flex flex-wrap items-center justify-center gap-1.5 text-text-secondary">
        Sudah punya akun?
        <Link href={next ? `/login?next=${encodeURIComponent(next)}` : "/login"} className="mt-body-s-strong inline-flex min-h-11 items-center rounded-sm text-text-link hover:underline md:min-h-0">
          Masuk dengan Google
        </Link>
      </p>
      <CatatanSimulasi />
      <PemilihPersona buka={buka} onTutup={() => setBuka(false)} onPilih={lanjut} hanya={["aulia"]} judul="Pilih akun Google baru (simulasi)" />
    </>
  );
}

/* ---------- P06b · Lengkapi data ---------- */

interface DataAkun {
  nama: string;
  nim: string;
  prodi: string;
  angkatan: string;
  pdp: boolean;
  wa: boolean;
}

export function HalamanLengkapiData() {
  const sp = useSearchParams();
  const tujuan = tujuanAman(sp.get("next"));
  const aulia = PERSONA.aulia;
  const [, simpanProfil] = useSimpanan<Partial<DataAkun> | null>("profil:aulia", null);
  const [d, setD] = useState<DataAkun>({ nama: aulia.nama, nim: aulia.nim, prodi: aulia.prodi, angkatan: String(aulia.angkatan), pdp: false, wa: false });
  const [dikirim, setDikirim] = useState(false);
  const [memuat, setMemuat] = useState(false);
  const { masuk } = usePersona();
  const router = useRouter();
  const toast = useToast();
  const galat: { id: string; pesan: string }[] = [];
  if (!d.nama.trim()) galat.push({ id: "f-nama", pesan: "Nama lengkap wajib diisi" });
  if (!/^\d{10}$/.test(d.nim)) galat.push({ id: "f-nim", pesan: "NIM harus 10 digit angka sesuai KTM" });
  if (!d.pdp) galat.push({ id: "f-pdp", pesan: "Setujui pemrosesan data untuk melanjutkan" });
  const err = (id: string) => (dikirim ? galat.find((g) => g.id === id)?.pesan : undefined);
  const kirim = async (e: React.FormEvent) => {
    e.preventDefault();
    setDikirim(true);
    if (galat.length) {
      document.getElementById(galat[0]!.id)?.focus();
      return;
    }
    setMemuat(true);
    await jeda();
    simpanProfil({ nama: d.nama, nim: d.nim, prodi: d.prodi, angkatan: d.angkatan, wa: d.wa });
    masuk("aulia");
    toast({ judul: "Akun dibuat", isi: "Selamat datang di Mantra!", jenis: "sukses" });
    router.replace(tujuan);
  };
  return (
    <form onSubmit={kirim} noValidate className="space-y-5">
      <div className="space-y-2">
        <h1 className="mt-display-m text-text-heading-display">Lengkapi data mahasiswa</h1>
        <p className="mt-body-m text-text-secondary">Langkah 2 dari 2. Data ini dipakai saat kamu mengajukan bergabung ke organisasi, jadi cukup diisi sekali.</p>
      </div>
      {dikirim && galat.length ? <RingkasanError galat={galat} /> : null}
      <div className="flex items-center gap-3 rounded-lg bg-bg-surface-sunken p-3.5">
        <Avatar nama={aulia.nama} />
        <div className="min-w-0 flex-1">
          <p className="mt-body-s-strong text-text-primary">{aulia.nama}</p>
          <p className="mt-caption truncate text-text-secondary">{aulia.email}</p>
        </div>
        <Badge nada="success" ikon={ShieldCheck} className="hidden sm:inline-flex">
          Tersambung
        </Badge>
      </div>
      <Field label="Nama lengkap" id="f-nama" wajib bantuan="Diambil dari Google · ubah bila berbeda dengan KTM" error={err("f-nama")}>
        {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={d.nama} onChange={(e) => setD({ ...d, nama: e.target.value })} autoComplete="name" />}
      </Field>
      <Field label="NIM" id="f-nim" wajib bantuan="10 digit sesuai KTM" error={err("f-nim")}>
        {(p) => (
          <Input
            id={p.id}
            aria-describedby={p.describedBy}
            invalid={p.invalid}
            inputMode="numeric"
            maxLength={10}
            value={d.nim}
            onChange={(e) => setD({ ...d, nim: e.target.value.replace(/\D/g, "") })}
          />
        )}
      </Field>
      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Program studi" id="f-prodi" wajib>
          {(p) => (
            <Select id={p.id} value={d.prodi} onChange={(e) => setD({ ...d, prodi: e.target.value })}>
              {PRODI.map((x) => (
                <option key={x}>{x}</option>
              ))}
            </Select>
          )}
        </Field>
        <Field label="Angkatan" id="f-angkatan" wajib>
          {(p) => (
            <Select id={p.id} value={d.angkatan} onChange={(e) => setD({ ...d, angkatan: e.target.value })}>
              {["2026", "2025", "2024", "2023", "2022"].map((x) => (
                <option key={x}>{x}</option>
              ))}
            </Select>
          )}
        </Field>
      </div>
      <div className={cn("rounded-lg bg-bg-surface-sunken px-3.5 py-1", err("f-pdp") && "ring-2 ring-border-input-error")}>
        <Checkbox
          id="f-pdp"
          centang={d.pdp}
          onUbah={(v) => setD({ ...d, pdp: v })}
          invalid={!!err("f-pdp")}
          label={
            <span className="mt-caption text-text-secondary">
              Saya setuju NIM, prodi, dan kontak saya diproses Pusat Kemahasiswaan Universitas Nusantara untuk keanggotaan organisasi, sesuai UU No. 27 Tahun 2022 tentang Pelindungan Data Pribadi. Saya bisa meminta koreksi atau penghapusan data kapan saja.
            </span>
          }
        />
      </div>
      {err("f-pdp") ? <p className="mt-caption -mt-3 text-status-danger-text">{err("f-pdp")}</p> : null}
      <Checkbox centang={d.wa} onUbah={(v) => setD({ ...d, wa: v })} label={<span className="mt-caption text-text-secondary">Kirim pengingat acara & iuran ke WhatsApp (opsional)</span>} />
      <Button type="submit" penuh ikonKanan={ArrowRight} memuat={memuat}>
        Buat akun
      </Button>
      <CatatanSimulasi />
    </form>
  );
}
