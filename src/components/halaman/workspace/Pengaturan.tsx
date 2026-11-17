"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ArrowDown, ArrowUp, Eye, EyeOff, Monitor, Pencil, Plus, Smartphone, Trash2, Users } from "lucide-react";
import { ChipPeran, KELAS_KATEGORI } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Radio, RingkasanError, Select, Switch, Textarea } from "@/components/ui/Form";
import { Blok, Kartu } from "@/components/ui/Kartu";
import { UnggahBerkas } from "@/components/ui/Lainnya";
import { Modal } from "@/components/ui/Modal";
import { Segmented } from "@/components/ui/Navigasi";
import { EmptyState, KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { useToast } from "@/components/ui/Toast";
import { JagaIzin, useWorkspace } from "@/components/shell/Workspace";
import { formatAngka, idAcak, rupiah } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useMuat } from "@/services/inti";
import { simpanPengaturan, useAnggota, useDivisi, usePengaturanIuran, usePeran, useProfilPublik } from "@/services/workspace";
import type { Divisi, Kategori } from "@/data/organisasi";
import type { PengaturanIuran, ProfilPublik } from "@/data/workspace";
import { BarSimpan, KepalaTab } from "./Bersama";

const MENU = [
  { id: "profile", label: "Profil publik" },
  { id: "roles", label: "Peran" },
  { id: "divisions", label: "Divisi" },
  { id: "registration", label: "Form pendaftaran" },
  { id: "dues", label: "Iuran" },
];

/** Shell Pengaturan (SET_NAV §5): HP = Select di atas konten; tablet 200px & desktop 220px daftar vertikal kiri. */
export function ShellPengaturan({ children }: { children: React.ReactNode }) {
  const w = useWorkspace();
  const pathname = usePathname() ?? "";
  const router = useRouter();
  const aktif = MENU.find((m) => pathname.includes(`/settings/${m.id}`))?.id ?? "profile";
  return (
    <JagaIzin pengurus izin="pengaturan">
      <div className="grid gap-5 md:grid-cols-[200px_minmax(0,1fr)] xl:grid-cols-[220px_minmax(0,1fr)]">
        <div className="md:hidden">
          <Field label="Bagian pengaturan" id="set-nav">
            {(p) => (
              <Select id={p.id} value={aktif} onChange={(e) => router.push(`${w.base}/settings/${e.target.value}`)}>
                {MENU.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.label}
                  </option>
                ))}
              </Select>
            )}
          </Field>
        </div>
        <nav aria-label="Bagian pengaturan" className="hidden md:block">
          <ul className="space-y-1">
            {MENU.map((m) => (
              <li key={m.id}>
                <Link
                  href={`${w.base}/settings/${m.id}`}
                  aria-current={aktif === m.id ? "page" : undefined}
                  className={cn(
                    "mt-body-s flex min-h-10 items-center rounded-md px-3",
                    aktif === m.id ? "mt-body-s-strong bg-bg-selected text-text-primary" : "text-text-secondary hover:bg-bg-hover hover:text-text-primary",
                  )}
                >
                  {m.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="min-w-0">{children}</div>
      </div>
    </JagaIzin>
  );
}

/* ---------------- S10b · Divisi ---------------- */

export function PengaturanDivisi() {
  const w = useWorkspace();
  const toast = useToast();
  const { status, ulangi } = useMuat("divisi-" + w.slug);
  const [divisi, setDivisi] = useDivisi(w.slug);
  const anggota = useAnggota(w.slug);
  const { peran } = usePeran(w.slug);
  const [ubah, setUbah] = useState<{ asal?: string; d: Divisi } | null>(null);
  const [hapus, setHapus] = useState<Divisi | null>(null);
  const [galat, setGalat] = useState<{ id: string; pesan: string }[]>([]);
  const [simpan, setSimpan] = useState(false);
  const jumlah = (nama: string) => anggota.filter((a) => a.status === "aktif" && a.divisi === nama).length;
  const calonKepala = anggota.filter((a) => a.status === "aktif" && a.divisi !== "Pengurus inti");
  const err = (id: string) => galat.find((g) => g.id === id)?.pesan;

  const kirim = async () => {
    if (!ubah) return;
    const g: { id: string; pesan: string }[] = [];
    const nama = ubah.d.nama.trim();
    if (nama.length < 3) g.push({ id: "dv-nama", pesan: "Nama divisi minimal 3 karakter." });
    if (nama.length > 40) g.push({ id: "dv-nama", pesan: "Nama divisi maksimal 40 karakter." });
    if (divisi.some((d) => d.nama.toLowerCase() === nama.toLowerCase() && d.nama !== ubah.asal)) g.push({ id: "dv-nama", pesan: "Nama divisi sudah dipakai." });
    if (ubah.d.deskripsi.length > 160) g.push({ id: "dv-desk", pesan: "Deskripsi maksimal 160 karakter." });
    setGalat(g);
    if (g.length) return;
    setSimpan(true);
    await new Promise((r) => setTimeout(r, 400));
    const baru = { ...ubah.d, nama, anggota: jumlah(ubah.asal ?? nama) };
    setDivisi((l) => (ubah.asal ? l.map((d) => (d.nama === ubah.asal ? baru : d)) : [...l, baru]));
    setSimpan(false);
    toast({ judul: ubah.asal ? "Divisi diperbarui" : "Divisi ditambahkan", isi: `${nama} · opsi di formulir pendaftaran ikut diperbarui.`, jenis: "sukses" });
    setUbah(null);
  };

  const konfirmasiHapus = async () => {
    if (!hapus) return;
    await new Promise((r) => setTimeout(r, 300));
    setDivisi((l) => l.filter((d) => d.nama !== hapus.nama));
    toast({ judul: "Divisi dihapus", isi: `${hapus.nama} tidak lagi muncul di formulir pendaftaran.`, jenis: "sukses" });
    setHapus(null);
  };

  return (
    <div className="space-y-5">
      <KepalaTab
        judul="Divisi"
        deskripsi="Kepala, jumlah anggota, dan peran otomatis tiap divisi. Daftar ini juga menjadi pilihan di formulir pendaftaran."
        aksi={
          <Button ikonKiri={Plus} onClick={() => (setGalat([]), setUbah({ d: { nama: "", deskripsi: "", kepala: "", anggota: 0, peranOtomatis: "Staf" } }))}>
            Tambah divisi
          </Button>
        }
      />
      <KeadaanMuat
        status={status}
        onUlangi={ulangi}
        skeleton={<SkeletonDaftar tipe="kartu" baris={4} />}
        kosong={!divisi.length && <EmptyState ikon={Users} judul="Belum ada divisi" isi="Tambahkan divisi agar pendaftar bisa memilih minatnya." />}
      >
        <ul className="grid gap-4 md:grid-cols-2">
          {divisi.map((d) => (
            <li key={d.nama}>
              <Kartu as="article" className="flex h-full flex-col gap-3 p-4 md:p-5" aria-labelledby={`dv-${d.nama}`}>
                <div className="flex items-start gap-2">
                  <h3 id={`dv-${d.nama}`} className="mt-heading-h4 min-w-0 flex-1 text-text-heading">
                    {d.nama}
                  </h3>
                  <Button varian="ghost" ukuran="s" ikonKiri={Pencil} onClick={() => (setGalat([]), setUbah({ asal: d.nama, d }))} aria-label={`Ubah ${d.nama}`}>
                    Ubah
                  </Button>
                </div>
                <p className="mt-body-s line-clamp-2 text-text-secondary">{d.deskripsi || "Belum ada deskripsi."}</p>
                <dl className="mt-body-s mt-auto grid grid-cols-3 gap-3 border-t border-border-default pt-3">
                  <div className="min-w-0">
                    <dt className="mt-caption text-text-muted">Kepala</dt>
                    <dd className="truncate text-text-primary" title={d.kepala}>
                      {d.kepala || "—"}
                    </dd>
                  </div>
                  <div>
                    <dt className="mt-caption text-text-muted">Anggota</dt>
                    <dd className="tabular-nums text-text-primary">{jumlah(d.nama)}</dd>
                  </div>
                  <div className="min-w-0">
                    <dt className="mt-caption text-text-muted">Peran otomatis</dt>
                    <dd>
                      <ChipPeran nama={d.peranOtomatis ?? "Anggota"} warna={peran.find((p) => p.nama === d.peranOtomatis)?.warna ?? 0} />
                    </dd>
                  </div>
                </dl>
              </Kartu>
            </li>
          ))}
        </ul>
      </KeadaanMuat>
      <Modal
        buka={!!ubah}
        onTutup={() => setUbah(null)}
        judul={ubah?.asal ? `Ubah ${ubah.asal}` : "Tambah divisi"}
        kaki={
          <>
            {ubah?.asal ? (
              <Button varian="ghost" ikonKiri={Trash2} onClick={() => (setHapus(ubah.d), setUbah(null))} className="sm:mr-auto">
                Hapus divisi
              </Button>
            ) : null}
            <Button varian="secondary" onClick={() => setUbah(null)}>
              Batal
            </Button>
            <Button memuat={simpan} onClick={kirim}>
              Simpan divisi
            </Button>
          </>
        }
      >
        {ubah ? (
          <div className="space-y-4">
            <RingkasanError galat={galat} />
            <Field label="Nama divisi" id="dv-nama" wajib maks={40} panjang={ubah.d.nama.length} error={err("dv-nama")}>
              {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={ubah.d.nama} onChange={(e) => setUbah({ ...ubah, d: { ...ubah.d, nama: e.target.value } })} />}
            </Field>
            <Field label="Deskripsi" id="dv-desk" maks={160} panjang={ubah.d.deskripsi.length} error={err("dv-desk")}>
              {(p) => <Textarea id={p.id} rows={3} aria-describedby={p.describedBy} invalid={p.invalid} value={ubah.d.deskripsi} onChange={(e) => setUbah({ ...ubah, d: { ...ubah.d, deskripsi: e.target.value } })} />}
            </Field>
            <Field label="Kepala divisi" id="dv-kepala">
              {(p) => (
                <Select id={p.id} value={ubah.d.kepala} onChange={(e) => setUbah({ ...ubah, d: { ...ubah.d, kepala: e.target.value } })}>
                  <option value="">Belum ditentukan</option>
                  {calonKepala.map((a) => (
                    <option key={a.id} value={a.nama}>
                      {a.nama} · {a.divisi}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            <Field label="Peran otomatis" id="dv-peran" bantuan="Diberikan ke anggota yang diterima di divisi ini.">
              {(p) => (
                <Select id={p.id} aria-describedby={p.describedBy} value={ubah.d.peranOtomatis ?? "Anggota"} onChange={(e) => setUbah({ ...ubah, d: { ...ubah.d, peranOtomatis: e.target.value } })}>
                  {peran
                    .filter((x) => !["ketua", "wakil", "sekretaris", "bendahara"].includes(x.id))
                    .map((x) => (
                      <option key={x.id}>{x.nama}</option>
                    ))}
                </Select>
              )}
            </Field>
          </div>
        ) : null}
      </Modal>
      <Modal
        buka={!!hapus}
        onTutup={() => setHapus(null)}
        judul={`Hapus ${hapus?.nama ?? "divisi"}?`}
        deskripsi={hapus && jumlah(hapus.nama) ? `${jumlah(hapus.nama)} anggota di divisi ini tetap tercatat, tetapi tanpa divisi aktif.` : "Divisi hilang dari formulir pendaftaran."}
        hpPenuh={false}
        kaki={
          <>
            <Button varian="secondary" onClick={() => setHapus(null)}>
              Batal
            </Button>
            <Button varian="danger" onClick={konfirmasiHapus}>
              Hapus divisi
            </Button>
          </>
        }
      >
        <p className="mt-body-s text-text-secondary">Tindakan ini bisa dibatalkan dengan menambah ulang divisi yang sama.</p>
      </Modal>
    </div>
  );
}

/* ---------------- S10c · Profil publik ---------------- */

const AKSEN: { nilai: ProfilPublik["aksen"]; label: string; kategori: Kategori }[] = [
  { nilai: "himpunan", label: "Himpunan", kategori: "himpunan" },
  { nilai: "teknologi", label: "Teknologi", kategori: "teknologi" },
  { nilai: "sosial", label: "Sosial", kategori: "sosial" },
  { nilai: "seni", label: "Seni", kategori: "seni" },
  { nilai: "kewirausahaan", label: "Kewirausahaan", kategori: "kewirausahaan" },
];

export function PengaturanProfil() {
  const w = useWorkspace();
  const toast = useToast();
  const { status, ulangi } = useMuat("profil-" + w.slug);
  const [tersimpan] = useProfilPublik(w.slug);
  const [f, setF] = useState<ProfilPublik | null>(null);
  const [sampul, setSampul] = useState<string[]>([]);
  const [layar, setLayar] = useState<"desktop" | "hp">("desktop");
  const [pratinjau, setPratinjau] = useState(false);
  const [simpan, setSimpan] = useState<"draf" | "terbit" | null>(null);
  const [galat, setGalat] = useState<{ id: string; pesan: string }[]>([]);
  const v = f ?? tersimpan;
  const atur = (x: Partial<ProfilPublik>) => setF({ ...v, ...x });
  const err = (id: string) => galat.find((g) => g.id === id)?.pesan;
  const berubah = !!f;

  const geser = (i: number, arah: -1 | 1) => {
    const b = [...v.bagian];
    const j = i + arah;
    if (j < 0 || j >= b.length) return;
    [b[i], b[j]] = [b[j]!, b[i]!];
    atur({ bagian: b });
  };

  const kirim = async (jenis: "draf" | "terbit") => {
    const g: { id: string; pesan: string }[] = [];
    if (v.judul.trim().length < 10) g.push({ id: "pp-judul", pesan: "Judul hero minimal 10 karakter." });
    if (v.judul.length > 80) g.push({ id: "pp-judul", pesan: "Judul hero maksimal 80 karakter." });
    if (v.subjudul.length > 120) g.push({ id: "pp-sub", pesan: "Subjudul maksimal 120 karakter." });
    if (v.tombol.trim().length < 3 || v.tombol.length > 24) g.push({ id: "pp-tombol", pesan: "Teks tombol 3–24 karakter." });
    setGalat(g);
    if (g.length) return;
    setSimpan(jenis);
    try {
      await simpanPengaturan("profil:" + w.slug, { ...v, terbit: jenis === "terbit" ? true : v.terbit, diterbitkan: jenis === "terbit" ? "22 Okt 2026" : v.diterbitkan });
      toast({
        judul: jenis === "terbit" ? "Halaman publik diterbitkan" : "Draf profil disimpan",
        isi: jenis === "terbit" ? `Perubahan tampil di web ${w.org.singkatan}.` : "Belum tampil untuk tamu sampai diterbitkan.",
        jenis: "sukses",
        ...(jenis === "terbit" ? { aksi: { label: "Lihat", onKlik: () => window.open(`/organization/${w.slug}`, "_blank", "noopener") } } : {}),
      });
      setF(null);
    } finally {
      setSimpan(null);
    }
  };

  const panelPratinjau = <PratinjauProfil v={v} layar={layar} namaOrg={w.org.nama} />;

  return (
    <div className="space-y-5">
      <KepalaTab
        judul="Profil publik"
        deskripsi={`Atur tampilan web ${w.org.singkatan} untuk tamu. Terakhir diterbitkan ${tersimpan.diterbitkan}.`}
        aksi={
          <Button varian="secondary" ikonKiri={Eye} href={`/organization/${w.slug}`} target="_blank" rel="noopener" aria-label="Lihat sebagai tamu (tab baru)">
            Lihat sebagai tamu
          </Button>
        }
      />
      <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar baris={5} />}>
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
          <div className="min-w-0 space-y-5">
            <RingkasanError galat={galat} />
            <Blok judul="Hero" idJudul="pp-hero">
              <Field label="Judul" id="pp-judul" wajib maks={80} panjang={v.judul.length} error={err("pp-judul")}>
                {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={v.judul} onChange={(e) => atur({ judul: e.target.value })} />}
              </Field>
              <Field label="Subjudul" id="pp-sub" maks={120} panjang={v.subjudul.length} error={err("pp-sub")}>
                {(p) => <Textarea id={p.id} rows={2} aria-describedby={p.describedBy} invalid={p.invalid} value={v.subjudul} onChange={(e) => atur({ subjudul: e.target.value })} />}
              </Field>
              <Field label="Teks tombol" id="pp-tombol" wajib maks={24} panjang={v.tombol.length} error={err("pp-tombol")}>
                {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={v.tombol} onChange={(e) => atur({ tombol: e.target.value })} />}
              </Field>
              <UnggahBerkas label="Foto sampul hero" bantuan="JPG atau PNG · rasio 16:9 · maks. 5 MB" terima=".jpg,.jpeg,.png" berkas={sampul} onUbah={(b) => (setSampul(b), atur({}))} />
              <fieldset className="min-w-0">
                <legend className="mt-body-s-strong text-text-primary">Warna aksen</legend>
                <div className="mt-2 flex flex-wrap gap-2">
                  {AKSEN.map((a) => (
                    <label
                      key={a.nilai}
                      className={cn(
                        "mt-body-s inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full border px-3 has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-border-focus md:min-h-9",
                        v.aksen === a.nilai ? "border-border-focus bg-bg-selected text-text-primary" : "border-border-default text-text-secondary hover:bg-bg-hover",
                      )}
                    >
                      <input type="radio" name="pp-aksen" value={a.nilai} checked={v.aksen === a.nilai} onChange={() => atur({ aksen: a.nilai })} className="sr-only" />
                      <span className={cn("size-3 rounded-full", KELAS_KATEGORI[a.kategori].titik)} aria-hidden />
                      {a.label}
                    </label>
                  ))}
                </div>
              </fieldset>
            </Blok>
            <Blok judul="Bagian halaman" idJudul="pp-bagian">
              <p className="mt-caption -mt-2 text-text-muted">Urutkan dengan tombol naik/turun. Bagian tersembunyi tidak tampil untuk tamu.</p>
              <ol className="divide-y divide-border-default rounded-lg border border-border-default">
                {v.bagian.map((b, i) => (
                  <li key={b.id} className="flex items-center gap-2 px-3 py-2">
                    <span className="mt-caption w-5 shrink-0 tabular-nums text-text-muted">{i + 1}</span>
                    <span className={cn("mt-body-s min-w-0 flex-1 truncate", b.tampil ? "text-text-primary" : "text-text-muted line-through")}>{b.nama}</span>
                    <button type="button" onClick={() => geser(i, -1)} disabled={i === 0} aria-label={`Naikkan ${b.nama}`} className="inline-flex size-11 items-center justify-center rounded-md text-text-secondary hover:bg-bg-hover disabled:text-text-disabled md:size-9">
                      <ArrowUp size={16} aria-hidden />
                    </button>
                    <button type="button" onClick={() => geser(i, 1)} disabled={i === v.bagian.length - 1} aria-label={`Turunkan ${b.nama}`} className="inline-flex size-11 items-center justify-center rounded-md text-text-secondary hover:bg-bg-hover disabled:text-text-disabled md:size-9">
                      <ArrowDown size={16} aria-hidden />
                    </button>
                    <Switch labelTersembunyi label={`Tampilkan ${b.nama}`} nyala={b.tampil} onUbah={(x) => atur({ bagian: v.bagian.map((y) => (y.id === b.id ? { ...y, tampil: x } : y)) })} />
                  </li>
                ))}
              </ol>
            </Blok>
            <div className="xl:hidden md:block hidden">
              <h3 className="mt-heading-h4 mb-3 text-text-heading">Pratinjau</h3>
              {panelPratinjau}
            </div>
          </div>
          <div className="hidden min-w-0 xl:block">
            <div className="sticky top-20 space-y-3">
              <div className="flex items-center justify-between gap-3">
                <h3 className="mt-heading-h4 text-text-heading">Pratinjau</h3>
                <Segmented
                  label="Ukuran pratinjau"
                  nilai={layar}
                  onUbah={setLayar}
                  opsi={[
                    { nilai: "desktop", label: "Desktop", ikon: Monitor },
                    { nilai: "hp", label: "HP", ikon: Smartphone },
                  ]}
                />
              </div>
              {panelPratinjau}
            </div>
          </div>
        </div>
        <BarSimpan keterangan={berubah ? "Ada perubahan yang belum disimpan." : v.terbit ? `Terbit · ${tersimpan.diterbitkan}` : "Belum diterbitkan"}>
          <Button varian="secondary" ikonKiri={Eye} onClick={() => setPratinjau(true)} className="md:hidden">
            Pratinjau
          </Button>
          <Button varian="secondary" memuat={simpan === "draf"} onClick={() => kirim("draf")} disabled={!berubah}>
            Simpan draf
          </Button>
          <Button memuat={simpan === "terbit"} onClick={() => kirim("terbit")}>
            Terbitkan
          </Button>
        </BarSimpan>
      </KeadaanMuat>
      <Modal buka={pratinjau} onTutup={() => setPratinjau(false)} judul="Pratinjau halaman publik" deskripsi="Tampilan HP">
        <PratinjauProfil v={v} layar="hp" namaOrg={w.org.nama} />
      </Modal>
    </div>
  );
}

function PratinjauProfil({ v, layar, namaOrg }: { v: ProfilPublik; layar: "desktop" | "hp"; namaOrg: string }) {
  const kat = AKSEN.find((a) => a.nilai === v.aksen)?.kategori ?? "himpunan";
  const tampil = v.bagian.filter((b) => b.tampil);
  return (
    <div className={cn("mx-auto overflow-hidden rounded-xl border border-border-default bg-bg-surface", layar === "hp" ? "max-w-[360px]" : "w-full")} aria-label="Pratinjau">
      <div className="relative flex aspect-[16/9] flex-col justify-end bg-bg-footer p-4">
        <span className={cn("absolute top-0 left-0 h-1 w-full", KELAS_KATEGORI[kat].titik)} aria-hidden />
        <p className="mt-caption text-text-on-brand/80">{namaOrg}</p>
        <p className={cn("text-text-on-brand", layar === "hp" ? "mt-heading-h4" : "mt-heading-h3")}>{v.judul || "Judul hero"}</p>
        {v.subjudul ? <p className="mt-body-s mt-1 line-clamp-2 text-text-on-brand/80">{v.subjudul}</p> : null}
        <span className="mt-button-s mt-3 inline-flex min-h-8 w-fit items-center rounded-md bg-action-primary px-3 text-text-on-brand">{v.tombol || "Tombol"}</span>
      </div>
      <ol className="space-y-2 p-4">
        {tampil.map((b) => (
          <li key={b.id} className="rounded-md bg-bg-surface-sunken px-3 py-2">
            <p className="mt-body-s-strong text-text-primary">{b.nama}</p>
            <div className="mt-1.5 h-1.5 w-2/3 rounded-full bg-border-default" aria-hidden />
          </li>
        ))}
        {!tampil.length ? <li className="mt-body-s text-text-muted">Semua bagian disembunyikan.</li> : null}
      </ol>
      {v.bagian.some((b) => !b.tampil) ? (
        <p className="mt-caption flex items-center gap-1.5 border-t border-border-default px-4 py-2 text-text-muted">
          <EyeOff size={12} aria-hidden /> Disembunyikan: {v.bagian.filter((b) => !b.tampil).map((b) => b.nama).join(", ")}
        </p>
      ) : null}
    </div>
  );
}

/* ---------------- S10e · Iuran ---------------- */

export function PengaturanIuranOrg() {
  const w = useWorkspace();
  const toast = useToast();
  const { status, ulangi } = useMuat("set-iuran-" + w.slug);
  const [tersimpan] = usePengaturanIuran(w.slug);
  const anggota = useAnggota(w.slug);
  const [f, setF] = useState<PengaturanIuran | null>(null);
  const [nominalTeks, setNominalTeks] = useState<string | null>(null);
  const [tambahK, setTambahK] = useState(false);
  const [kNama, setKNama] = useState("");
  const [kJenis, setKJenis] = useState<"50" | "bebas">("50");
  const [kKet, setKKet] = useState("");
  const [simpan, setSimpan] = useState(false);
  const [galat, setGalat] = useState<{ id: string; pesan: string }[]>([]);
  const v = f ?? tersimpan;
  const atur = (x: Partial<PengaturanIuran>) => setF({ ...v, ...x });
  const err = (id: string) => galat.find((g) => g.id === id)?.pesan;

  const aktif = anggota.filter((a) => a.status === "aktif").length;
  const perkiraan = useMemo(() => {
    const bebas = v.keringanan.filter((k) => k.jenis === "bebas").length;
    const separuh = v.keringanan.filter((k) => k.jenis === "50").length;
    return Math.max(0, aktif - bebas - separuh) * v.nominal + separuh * Math.round(v.nominal / 2);
  }, [v, aktif]);
  const jatuh = v.jatuhTempo === "akhir-bulan" ? "31 Okt 2026" : v.jatuhTempo === "tanggal-10" ? "10 Okt 2026" : "25 Okt 2026";

  const kirim = async () => {
    const g: { id: string; pesan: string }[] = [];
    if (!v.nominal || v.nominal < 1000) g.push({ id: "si-nominal", pesan: "Nominal minimal Rp1.000." });
    if (v.nominal > 1_000_000) g.push({ id: "si-nominal", pesan: "Nominal maksimal Rp1.000.000." });
    if (!v.caraBayar.transfer && !v.caraBayar.qris && !v.caraBayar.tunai) g.push({ id: "si-cara", pesan: "Pilih minimal satu cara bayar." });
    setGalat(g);
    if (g.length) return;
    setSimpan(true);
    try {
      await simpanPengaturan("pengaturan-iuran:" + w.slug, v);
      toast({ judul: "Pengaturan iuran disimpan", isi: `${rupiah(v.nominal)} per ${v.periode === "bulanan" ? "bulan" : "semester"} · berlaku untuk tagihan berikutnya.`, jenis: "sukses" });
      setF(null);
      setNominalTeks(null);
    } finally {
      setSimpan(false);
    }
  };

  const tambahKeringanan = () => {
    if (!kNama) return;
    atur({ keringanan: [...v.keringanan, { id: idAcak("k"), nama: kNama, jenis: kJenis, ket: kKet.trim() || (kJenis === "bebas" ? "Bebas iuran" : `Keringanan 50% · ${rupiah(Math.round(v.nominal / 2))}`) }] });
    setKNama("");
    setKKet("");
    setTambahK(false);
  };

  return (
    <div className="space-y-5">
      <KepalaTab judul="Iuran" deskripsi="Nominal, jatuh tempo, cara bayar, dan keringanan. Perubahan berlaku untuk tagihan berikutnya." />
      <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar baris={6} />}>
        <div className="grid gap-5 lg:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-5">
            <RingkasanError galat={galat} />
            <Blok judul="Tagihan" idJudul="si-tagihan">
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Nominal (Rp)" id="si-nominal" wajib error={err("si-nominal")} bantuan={rupiah(v.nominal)}>
                  {(p) => (
                    <Input
                      id={p.id}
                      inputMode="numeric"
                      aria-describedby={p.describedBy}
                      invalid={p.invalid}
                      value={nominalTeks ?? String(v.nominal)}
                      onChange={(e) => {
                        const t = e.target.value.replace(/\D/g, "");
                        setNominalTeks(t);
                        atur({ nominal: Number(t) });
                      }}
                    />
                  )}
                </Field>
                <Field label="Mulai berlaku" id="si-mulai">
                  {(p) => <Input id={p.id} type="month" value={v.mulai} onChange={(e) => atur({ mulai: e.target.value })} />}
                </Field>
              </div>
              <fieldset className="min-w-0">
                <legend className="mt-body-s-strong text-text-primary">Periode</legend>
                <div className="flex flex-wrap gap-x-6">
                  <Radio nama="si-periode" nilai="bulanan" terpilih={v.periode === "bulanan"} onPilih={() => atur({ periode: "bulanan" })} label="Bulanan" />
                  <Radio nama="si-periode" nilai="semester" terpilih={v.periode === "semester"} onPilih={() => atur({ periode: "semester" })} label="Per semester" />
                </div>
              </fieldset>
              <Field label="Jatuh tempo" id="si-tempo">
                {(p) => (
                  <Select id={p.id} value={v.jatuhTempo} onChange={(e) => atur({ jatuhTempo: e.target.value as PengaturanIuran["jatuhTempo"] })}>
                    <option value="akhir-bulan">Akhir bulan</option>
                    <option value="tanggal-10">Tanggal 10</option>
                    <option value="tanggal-25">Tanggal 25</option>
                  </Select>
                )}
              </Field>
              <Switch nyala={v.bolehSebagian} onUbah={(x) => atur({ bolehSebagian: x })} label="Boleh bayar sebagian" keterangan="Sisa tagihan tetap ditagih sampai lunas" />
              <Switch nyala={v.gratisBulanPertama} onUbah={(x) => atur({ gratisBulanPertama: x })} label="Gratis bulan pertama" keterangan="Untuk anggota yang baru diterima" />
            </Blok>
            <Blok judul="Cara bayar & pengingat" idJudul="si-cara">
              <fieldset className="min-w-0" id="si-cara-f">
                <legend className="mt-body-s-strong text-text-primary">Cara bayar</legend>
                <Checkbox centang={v.caraBayar.transfer} onUbah={(x) => atur({ caraBayar: { ...v.caraBayar, transfer: x } })} label="Transfer bank" keterangan="Anggota mengunggah bukti, Bendahara memverifikasi" />
                <Checkbox centang={v.caraBayar.qris} onUbah={(x) => atur({ caraBayar: { ...v.caraBayar, qris: x } })} label="QRIS di sekretariat" />
                <Checkbox centang={v.caraBayar.tunai} onUbah={(x) => atur({ caraBayar: { ...v.caraBayar, tunai: x } })} label="Tunai ke Bendahara" />
                {err("si-cara") ? <p className="mt-caption text-status-danger-text">{err("si-cara")}</p> : null}
              </fieldset>
              <Switch nyala={v.pengingatEmail} onUbah={(x) => atur({ pengingatEmail: x })} label="Pengingat email otomatis" keterangan="3 hari sebelum jatuh tempo" />
              <Switch nyala={v.pengingatWa} onUbah={(x) => atur({ pengingatWa: x })} label="Pengingat WhatsApp otomatis" keterangan="Di hari jatuh tempo (simulasi)" />
              <Switch nyala={v.lapor7Hari} onUbah={(x) => atur({ lapor7Hari: x })} label="Laporkan tunggakan ke Bendahara" keterangan="Bila belum bayar 7 hari setelah jatuh tempo" />
            </Blok>
            <Blok
              judul="Keringanan per anggota"
              idJudul="si-kr"
              aksi={
                <Button varian="secondary" ukuran="s" ikonKiri={Plus} onClick={() => setTambahK(true)}>
                  Tambah
                </Button>
              }
            >
              {v.keringanan.length ? (
                <ul className="divide-y divide-border-default">
                  {v.keringanan.map((k) => (
                    <li key={k.id} className="flex items-center gap-3 py-2">
                      <div className="min-w-0 flex-1">
                        <p className="mt-body-s-strong truncate text-text-primary">{k.nama}</p>
                        <p className="mt-caption text-text-muted">{k.ket}</p>
                      </div>
                      <Button varian="ghost" ukuran="s" ikonKiri={Trash2} onClick={() => atur({ keringanan: v.keringanan.filter((x) => x.id !== k.id) })} aria-label={`Hapus keringanan ${k.nama}`}>
                        Hapus
                      </Button>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="mt-body-s text-text-secondary">Belum ada anggota dengan keringanan.</p>
              )}
            </Blok>
          </div>
          <div className="min-w-0 space-y-5">
            <div className="space-y-5 lg:sticky lg:top-20">
              <Blok judul="Pratinjau tagihan" idJudul="si-pr">
                <div className="rounded-lg border border-border-default p-4">
                  <p className="mt-caption text-text-muted">{w.org.singkatan} · tagihan untuk anggota</p>
                  <p className="mt-body-s-strong mt-1 text-text-primary">Iuran {v.periode === "bulanan" ? "Oktober 2026" : "Semester Ganjil 2026/2027"}</p>
                  <p className="mt-angka-stat text-text-heading">{rupiah(v.nominal || 0)}</p>
                  <p className="mt-caption text-status-accent-text">Jatuh tempo {jatuh}</p>
                  <p className="mt-caption mt-2 text-text-muted">
                    {[v.caraBayar.transfer && "Transfer", v.caraBayar.qris && "QRIS", v.caraBayar.tunai && "Tunai"].filter(Boolean).join(" · ") || "Belum ada cara bayar"}
                    {v.bolehSebagian ? " · boleh sebagian" : ""}
                  </p>
                </div>
              </Blok>
              <Blok judul="Perkiraan pemasukan" idJudul="si-pk">
                <p className="mt-angka-stat text-text-heading">{rupiah(perkiraan)}</p>
                <p className="mt-caption text-text-muted">
                  per {v.periode === "bulanan" ? "bulan" : "semester"} · {formatAngka(aktif)} anggota aktif, {v.keringanan.length} dengan keringanan
                </p>
              </Blok>
            </div>
          </div>
        </div>
        <BarSimpan keterangan={f ? "Ada perubahan yang belum disimpan." : "Semua perubahan tersimpan."}>
          <Button varian="secondary" disabled={!f} onClick={() => (setF(null), setNominalTeks(null), setGalat([]))}>
            Batalkan perubahan
          </Button>
          <Button memuat={simpan} onClick={kirim} disabled={!f}>
            Simpan pengaturan
          </Button>
        </BarSimpan>
      </KeadaanMuat>
      <Modal
        buka={tambahK}
        onTutup={() => setTambahK(false)}
        judul="Tambah keringanan"
        hpPenuh={false}
        kaki={
          <>
            <Button varian="secondary" onClick={() => setTambahK(false)}>
              Batal
            </Button>
            <Button onClick={tambahKeringanan} disabled={!kNama}>
              Tambahkan
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Field label="Anggota" id="kr-nama" wajib>
            {(p) => (
              <Select id={p.id} value={kNama} onChange={(e) => setKNama(e.target.value)}>
                <option value="">Pilih anggota</option>
                {anggota
                  .filter((a) => a.status !== "alumni" && !v.keringanan.some((k) => k.nama === a.nama))
                  .map((a) => (
                    <option key={a.id} value={a.nama}>
                      {a.nama} · {a.nim}
                    </option>
                  ))}
              </Select>
            )}
          </Field>
          <fieldset className="min-w-0">
            <legend className="mt-body-s-strong text-text-primary">Jenis keringanan</legend>
            <Radio nama="kr-jenis" nilai="50" terpilih={kJenis === "50"} onPilih={() => setKJenis("50")} label={`Potongan 50% (${rupiah(Math.round(v.nominal / 2))})`} />
            <Radio nama="kr-jenis" nilai="bebas" terpilih={kJenis === "bebas"} onPilih={() => setKJenis("bebas")} label="Bebas iuran" />
          </fieldset>
          <Field label="Alasan (opsional)" id="kr-ket" maks={60} panjang={kKet.length}>
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} value={kKet} onChange={(e) => setKKet(e.target.value.slice(0, 60))} placeholder="Mis. cuti akademik" />}
          </Field>
        </div>
      </Modal>
    </div>
  );
}
