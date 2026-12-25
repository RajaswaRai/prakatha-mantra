"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Eye, ImagePlus, Info, PenLine, Plus, Save, Send, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Badge, BadgeStatus } from "@/components/ui/Badge";
import { Foto } from "@/components/ui/Avatar";
import { Field, Input, RingkasanError, Select } from "@/components/ui/Form";
import { Blok } from "@/components/ui/Kartu";
import { EditorTeks } from "@/components/ui/Lainnya";
import { Breadcrumb } from "@/components/ui/Navigasi";
import { EmptyState } from "@/components/ui/Status";
import { useToast } from "@/components/ui/Toast";
import { IsiHalaman } from "@/components/shell/Mahasiswa";
import { usePersona } from "@/lib/persona";
import { bacaDrafOtomatis, simpanDrafOtomatis, simpanTulisan, useTulisan } from "@/services/blog";
import { useKeanggotaan } from "@/services/mahasiswa";
import { KATEGORI_ARTIKEL } from "@/data/artikel";
import { cariOrganisasi } from "@/data/organisasi";
import type { Persona } from "@/data/persona";
import type { TulisanBlog } from "@/data/lainnya";

/** S14b · Tulis/ubah artikel dengan draf otomatis. `?id=` membuka tulisan yang sudah ada. */
export function TulisArtikel() {
  const { persona } = usePersona();
  const sp = useSearchParams();
  const id = sp.get("id") ?? undefined;
  const [tulisan] = useTulisan(persona?.id);
  if (!persona) return null;
  const lama = id ? tulisan.find((t) => t.id === id) : undefined;
  if (id && !lama)
    return (
      <IsiHalaman lebar="4xl">
        <h1 className="sr-only">Tulisan tidak ditemukan</h1>
        <EmptyState judul="Tulisan tidak ditemukan" isi="Mungkin sudah dihapus." aksi={<Button href="/dashboard/blog">Kembali ke Blog saya</Button>} />
      </IsiHalaman>
    );
  return <Editor key={id ?? "baru"} p={persona} lama={lama} />;
}

const jam = () => new Intl.DateTimeFormat("id-ID", { hour: "2-digit", minute: "2-digit" }).format(new Date()).replace(":", ".");

/** Buang skrip, atribut on*, dan tautan javascript: sebelum pratinjau. */
function bersihkan(html: string) {
  return html
    .replace(/<\/?(script|style|iframe|object|embed)[^>]*>/gi, "")
    .replace(/\son\w+\s*=\s*("[^"]*"|'[^']*'|[^\s>]+)/gi, "")
    .replace(/(href|src)\s*=\s*("|')\s*javascript:[^"']*\2/gi, '$1="#"');
}

function hitungKata(html: string) {
  const teks = html.replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").trim();
  return teks ? teks.split(/\s+/).length : 0;
}

function Editor({ p, lama }: { p: Persona; lama?: TulisanBlog }) {
  const toast = useToast();
  const router = useRouter();
  const keanggotaan = useKeanggotaan(p.id);
  const pilihanPenulis = useMemo(
    () => [
      "Pribadi",
      ...keanggotaan.map((k) => {
        const o = cariOrganisasi(k.orgSlug);
        const s = o?.singkatan === "KSR" ? "KSR PMI Unit" : o?.singkatan;
        return k.divisi ? `${s} · Divisi ${k.divisi.split(" ")[0]}` : `${s}`;
      }),
    ],
    [keanggotaan],
  );
  const [awal] = useState(() => ({ ...(lama ?? {}), ...(bacaDrafOtomatis(p.id, lama?.id) ?? {}) }));
  const [judul, setJudul] = useState(awal.judul ?? "");
  const [isi, setIsi] = useState(awal.isi ?? "");
  const [ringkasan, setRingkasan] = useState(awal.ringkasan ?? "");
  const [kategori, setKategori] = useState(awal.kategori ?? KATEGORI_ARTIKEL[0]);
  const [terbitSebagai, setTerbitSebagai] = useState(awal.terbitSebagai ?? "Pribadi");
  const [tag, setTag] = useState<string[]>(awal.tag ?? []);
  const [tagBaru, setTagBaru] = useState("");
  const [sampul, setSampul] = useState<string | null>(null);
  const [pratinjau, setPratinjau] = useState(false);
  const [tersimpan, setTersimpan] = useState<string | null>(null);
  const [galat, setGalat] = useState<{ id: string; pesan: string }[]>([]);
  const [kirim, setKirim] = useState<"draf" | "tinjau" | null>(null);
  const berkasRef = useRef<HTMLInputElement>(null);
  const pertama = useRef(true);
  const err = (id: string) => galat.find((g) => g.id === id)?.pesan;
  const kata = hitungKata(isi);

  // Draf otomatis: simpan 800 ms setelah berhenti mengetik.
  useEffect(() => {
    if (pertama.current) {
      pertama.current = false;
      return;
    }
    const t = setTimeout(() => {
      simpanDrafOtomatis(p.id, lama?.id, { judul, isi, ringkasan, kategori, terbitSebagai, tag });
      setTersimpan(jam());
    }, 800);
    return () => clearTimeout(t);
  }, [judul, isi, ringkasan, kategori, terbitSebagai, tag, p.id, lama?.id]);

  const tambahTag = () => {
    const t = tagBaru.trim().replace(/^#/, "").replace(/\s+/g, "").toLowerCase();
    if (!t || tag.includes(t) || tag.length >= 5) return setTagBaru("");
    setTag([...tag, t]);
    setTagBaru("");
  };

  const simpan = async (status: "draft" | "review") => {
    if (status === "review") {
      const g: { id: string; pesan: string }[] = [];
      if (judul.trim().length < 10) g.push({ id: "ta-judul", pesan: "Judul minimal 10 karakter." });
      if (kata < 50) g.push({ id: "ta-isi", pesan: `Isi artikel minimal 50 kata (sekarang ${kata}).` });
      if (!ringkasan.trim()) g.push({ id: "ta-ringkasan", pesan: "Isi ringkasan untuk kartu artikel." });
      if (ringkasan.length > 160) g.push({ id: "ta-ringkasan", pesan: "Ringkasan maksimal 160 karakter." });
      setGalat(g);
      if (g.length) {
        requestAnimationFrame(() => document.querySelector<HTMLElement>("#ringkasan-ta [role='alert']")?.focus());
        return;
      }
    } else if (!judul.trim()) {
      setGalat([{ id: "ta-judul", pesan: "Beri judul dulu agar draf mudah ditemukan." }]);
      return;
    }
    setKirim(status === "draft" ? "draf" : "tinjau");
    try {
      const t = await simpanTulisan(p.id, {
        id: lama?.id,
        judul: judul.trim(),
        isi,
        ringkasan: ringkasan.trim(),
        kategori,
        terbitSebagai,
        tag,
        status,
        dibaca: lama?.dibaca ?? null,
        slugTerbit: lama?.slugTerbit,
      });
      if (status === "review") {
        toast({
          judul: "Artikel dikirim untuk ditinjau",
          isi: terbitSebagai === "Pribadi" ? "Pusat Kemahasiswaan meninjau dalam 1–2 hari kerja." : "Ketua organisasi akan meninjau tulisanmu.",
          jenis: "sukses",
        });
        router.push("/dashboard/blog");
      } else {
        toast({ judul: "Draf disimpan", jenis: "sukses" });
        setGalat([]);
        setTersimpan(jam());
        if (!lama) router.replace(`/dashboard/blog/write?id=${t.id}`);
      }
    } catch {
      toast({ judul: "Gagal menyimpan", isi: "Periksa koneksi lalu coba lagi.", jenis: "galat" });
    } finally {
      setKirim(null);
    }
  };

  const status = lama?.status ?? "draft";

  return (
    <IsiHalaman lebar="7xl" className="space-y-5">
      <div className="flex flex-col gap-3 xl:flex-row xl:items-center">
        <div className="flex min-w-0 flex-1 flex-wrap items-center gap-3">
          <Breadcrumb item={[{ label: "Blog", href: "/dashboard/blog" }, { label: lama ? "Ubah artikel" : "Tulis artikel" }]} />
          <h1 className="sr-only">{lama ? "Ubah artikel" : "Tulis artikel"}</h1>
          <BadgeStatus grup="artikel" status={status} />
          <span className="mt-caption text-text-muted" aria-live="polite">
            {tersimpan ? `Tersimpan otomatis ${tersimpan}` : "Draf tersimpan otomatis saat mengetik"}
          </span>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button varian="secondary" ikonKiri={pratinjau ? PenLine : Eye} aria-pressed={pratinjau} onClick={() => setPratinjau((v) => !v)}>
            {pratinjau ? "Kembali menulis" : "Pratinjau"}
          </Button>
          <Button varian="secondary" ikonKiri={Save} memuat={kirim === "draf"} onClick={() => simpan("draft")}>
            Simpan draf
          </Button>
          <Button ikonKiri={Send} memuat={kirim === "tinjau"} onClick={() => simpan("review")} className="flex-1 md:flex-none">
            Kirim untuk ditinjau
          </Button>
        </div>
      </div>

      <div id="ringkasan-ta">
        <RingkasanError galat={galat} />
      </div>

      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <section aria-label="Isi artikel" className="min-w-0 overflow-hidden rounded-xl border border-border-default bg-bg-surface">
          <div className="space-y-4 p-4 md:px-10 md:py-8 xl:px-12">
            <Foto rasio="16/9" keterangan={sampul ? `Foto sampul: ${sampul}` : "Foto sampul belum dipilih"} className="rounded-lg" />
            {!pratinjau ? (
              <>
                <input
                  ref={berkasRef}
                  type="file"
                  accept=".jpg,.jpeg,.png"
                  className="sr-only"
                  tabIndex={-1}
                  aria-hidden
                  onChange={(e) => {
                    const f = e.target.files?.[0];
                    if (f) {
                      setSampul(f.name);
                      toast({ judul: "Foto sampul dipilih", isi: f.name, jenis: "sukses" });
                    }
                  }}
                />
                <Button varian="secondary" ukuran="s" ikonKiri={ImagePlus} onClick={() => berkasRef.current?.click()}>
                  {sampul ? "Ganti foto sampul" : "Pilih foto sampul"}
                </Button>
                <label htmlFor="ta-judul" className="sr-only">
                  Judul artikel
                </label>
                <textarea
                  id="ta-judul"
                  rows={2}
                  value={judul}
                  onChange={(e) => setJudul(e.target.value.replace(/\n/g, ""))}
                  placeholder="Judul artikel"
                  aria-invalid={!!err("ta-judul") || undefined}
                  aria-describedby={err("ta-judul") ? "ta-judul-error" : undefined}
                  className="mt-display-m block w-full resize-none rounded-md bg-transparent text-text-heading-display placeholder:text-text-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-border-focus"
                />
                {err("ta-judul") ? (
                  <p id="ta-judul-error" className="mt-caption text-status-danger-text">
                    {err("ta-judul")}
                  </p>
                ) : null}
                <div id="ta-isi">
                  <EditorTeks html={isi} onUbah={setIsi} label="Isi artikel" placeholder="Mulai menulis cerita atau panduanmu…" toolbarMenempel />
                  {err("ta-isi") ? <p className="mt-caption mt-1.5 text-status-danger-text">{err("ta-isi")}</p> : null}
                </div>
              </>
            ) : (
              <article className="space-y-4">
                <p className="mt-label-m uppercase text-action-accent-subtle-text">
                  {kategori} · {terbitSebagai === "Pribadi" ? p.nama : terbitSebagai}
                </p>
                <h2 className="mt-display-m text-balance text-text-heading-display">{judul || "Judul artikel"}</h2>
                {ringkasan ? <p className="mt-artikel-kutipan text-text-secondary">{ringkasan}</p> : null}
                <div
                  className="mt-artikel-isi text-text-primary [&_a]:text-text-link [&_a]:underline [&_blockquote]:border-l-4 [&_blockquote]:border-action-accent [&_blockquote]:pl-4 [&_blockquote]:italic [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:my-3 [&_ul]:list-disc [&_ul]:pl-6"
                  // Isi berasal dari editor pengguna sendiri di perangkat ini (demo tanpa server), tetap dibersihkan.
                  dangerouslySetInnerHTML={{ __html: bersihkan(isi) || "<p>Belum ada isi.</p>" }}
                />
              </article>
            )}
          </div>
          <div className="mt-caption flex flex-wrap gap-x-4 gap-y-1 border-t border-border-default bg-bg-surface-sunken px-4 py-3 text-text-muted">
            <span>
              {kata} kata · {Math.max(1, Math.round(kata / 200))} menit baca
            </span>
            <span className="hidden md:inline">Pilih teks lalu pakai toolbar untuk tebal, kutipan, atau daftar</span>
          </div>
        </section>

        <div className="flex min-w-0 flex-col gap-5">
          <Blok judul="Terbitkan sebagai" idJudul="h-penulis">
            <Field label="Penulis" id="ta-penulis">
              {(f) => (
                <Select id={f.id} value={terbitSebagai} onChange={(e) => setTerbitSebagai(e.target.value)}>
                  {pilihanPenulis.map((x) => (
                    <option key={x} value={x}>
                      {x === "Pribadi" ? `Pribadi · ${p.nama}` : x}
                    </option>
                  ))}
                </Select>
              )}
            </Field>
            {pilihanPenulis.length > 1 ? (
              <p className="mt-caption text-text-secondary">Bisa juga atas nama organisasi — peranmu punya izin menulis artikel.</p>
            ) : null}
          </Blok>
          <Blok judul="Kategori & tag" idJudul="h-kategori">
            <Field label="Kategori" id="ta-kategori">
              {(f) => (
                <Select id={f.id} value={kategori} onChange={(e) => setKategori(e.target.value)}>
                  {KATEGORI_ARTIKEL.map((k) => (
                    <option key={k}>{k}</option>
                  ))}
                </Select>
              )}
            </Field>
            {tag.length ? (
              <ul className="flex flex-wrap gap-1.5" aria-label="Tag">
                {tag.map((t) => (
                  <li key={t}>
                    <Badge nada="neutral" className="pr-0.5">
                      #{t}
                      <button type="button" aria-label={`Hapus tag ${t}`} onClick={() => setTag(tag.filter((x) => x !== t))} className="ml-0.5 inline-flex size-5 items-center justify-center rounded-full hover:bg-bg-hover">
                        <X size={12} aria-hidden />
                      </button>
                    </Badge>
                  </li>
                ))}
              </ul>
            ) : null}
            <div className="flex gap-2">
              <Field label="Tambah tag" id="ta-tag" labelTersembunyi className="flex-1">
                {(f) => (
                  <Input
                    id={f.id}
                    placeholder="Tambah tag…"
                    value={tagBaru}
                    onChange={(e) => setTagBaru(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        tambahTag();
                      }
                    }}
                  />
                )}
              </Field>
              <Button varian="ghost" ukuran="s" ikonKiri={Plus} onClick={tambahTag} disabled={tag.length >= 5}>
                Tambah
              </Button>
            </div>
          </Blok>
          <Blok judul="Ringkasan" idJudul="h-ringkasan">
            <Field label="Muncul di kartu artikel" id="ta-ringkasan" wajib maks={160} panjang={ringkasan.length} error={err("ta-ringkasan")}>
              {(f) => <Input id={f.id} aria-describedby={f.describedBy} invalid={f.invalid} value={ringkasan} onChange={(e) => setRingkasan(e.target.value)} />}
            </Field>
          </Blok>
          <div className="flex gap-3 rounded-lg border border-status-info-border bg-status-info-bg p-4 text-status-info-text">
            <Info size={18} className="mt-0.5 shrink-0 text-status-info-icon" aria-hidden />
            <p className="mt-body-s">
              {terbitSebagai === "Pribadi"
                ? "Artikel pribadi ditinjau Pusat Kemahasiswaan (1–2 hari kerja). Kamu dapat notifikasi saat terbit atau ada catatan revisi."
                : "Artikel atas nama organisasi ditinjau ketua organisasi, lalu tampil juga di web organisasinya."}
            </p>
          </div>
        </div>
      </div>
    </IsiHalaman>
  );
}
