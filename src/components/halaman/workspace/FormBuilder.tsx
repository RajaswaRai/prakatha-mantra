"use client";

import { useState } from "react";
import { AlignLeft, ArrowDown, ArrowUp, CheckSquare, ChevronDown, CircleDot, Copy, Eye, Heading, Lock, Plus, Trash2, Type, Upload, Users, X } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Radio, Select, Switch, Textarea } from "@/components/ui/Form";
import { Blok, Kartu, Stat } from "@/components/ui/Kartu";
import { Modal } from "@/components/ui/Modal";
import { Tab } from "@/components/ui/Navigasi";
import { KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { useToast } from "@/components/ui/Toast";
import { useWorkspace } from "@/components/shell/Workspace";
import { idAcak, rupiah, tanggalPenuh } from "@/lib/format";
import { cn } from "@/lib/utils";
import { useMuat } from "@/services/inti";
import { simpanPengaturan, useDivisi, useFormPendaftaran, usePendaftar, usePengaturanIuran } from "@/services/workspace";
import { DATA_AKUN_OTOMATIS, type FormPendaftaran, type JenisPertanyaan, type Pertanyaan } from "@/data/workspace";
import { BarSimpan, KepalaTab } from "./Bersama";

const JENIS: { nilai: JenisPertanyaan; label: string; ikon: typeof Type }[] = [
  { nilai: "singkat", label: "Jawaban singkat", ikon: Type },
  { nilai: "paragraf", label: "Paragraf", ikon: AlignLeft },
  { nilai: "pilihan", label: "Pilihan ganda", ikon: CircleDot },
  { nilai: "centang", label: "Kotak centang", ikon: CheckSquare },
  { nilai: "unggah", label: "Unggah berkas", ikon: Upload },
  { nilai: "bagian", label: "Judul bagian", ikon: Heading },
];
const labelJenis = (j: JenisPertanyaan) => JENIS.find((x) => x.nilai === j)?.label ?? j;

/** S10d · Form pendaftaran ala Google Form: pertanyaan, respons (→ S09d), dan status pendaftaran. */
export function PengaturanFormPendaftaran() {
  const w = useWorkspace();
  const toast = useToast();
  const { status, ulangi } = useMuat("form-" + w.slug);
  const [tersimpan] = useFormPendaftaran(w.slug);
  const [divisi] = useDivisi(w.slug);
  const [iuran] = usePengaturanIuran(w.slug);
  const pendaftar = usePendaftar(w.slug);
  const [draf, setDraf] = useState<FormPendaftaran | null>(null);
  const [tab, setTab] = useState("pertanyaan");
  const [aktif, setAktif] = useState<string | null>("q-divisi");
  const [pratinjau, setPratinjau] = useState(false);
  const [simpan, setSimpan] = useState(false);
  const [galat, setGalat] = useState<Record<string, string>>({});
  const f = draf ?? tersimpan;
  const atur = (x: Partial<FormPendaftaran>) => setDraf({ ...f, ...x });
  const aturQ = (id: string, x: Partial<Pertanyaan>) => atur({ pertanyaan: f.pertanyaan.map((q) => (q.id === id ? { ...q, ...x } : q)) });
  const namaDivisi = divisi.map((d) => d.nama);
  const opsiTampil = (q: Pertanyaan) => (q.sinkronDivisi ? namaDivisi : q.id === "q-iuran" ? [`Saya bersedia membayar iuran anggota ${rupiah(iuran.nominal)}/bulan`] : (q.opsi ?? []));

  const tambah = (jenis: JenisPertanyaan) => {
    const id = idAcak("q");
    const q: Pertanyaan = jenis === "bagian" ? { id, judul: "Bagian baru", jenis, wajib: false } : { id, judul: "", jenis, wajib: false, opsi: jenis === "pilihan" || jenis === "centang" ? ["Opsi 1"] : undefined };
    const i = aktif ? f.pertanyaan.findIndex((x) => x.id === aktif) : -1;
    const b = [...f.pertanyaan];
    b.splice(i >= 0 ? i + 1 : b.length, 0, q);
    atur({ pertanyaan: b });
    setAktif(id);
    setTab("pertanyaan");
    requestAnimationFrame(() => document.getElementById("judul-" + id)?.focus());
  };
  const geser = (id: string, arah: -1 | 1) => {
    const b = [...f.pertanyaan];
    const i = b.findIndex((q) => q.id === id);
    const j = i + arah;
    if (j < 0 || j >= b.length) return;
    [b[i], b[j]] = [b[j]!, b[i]!];
    atur({ pertanyaan: b });
  };
  const duplikat = (q: Pertanyaan) => {
    const id = idAcak("q");
    const b = [...f.pertanyaan];
    b.splice(b.indexOf(q) + 1, 0, { ...q, id, judul: q.judul + " (salinan)", sinkronDivisi: false, opsi: q.sinkronDivisi ? [...namaDivisi] : q.opsi && [...q.opsi] });
    atur({ pertanyaan: b });
    setAktif(id);
  };
  const hapus = (q: Pertanyaan) => {
    atur({ pertanyaan: f.pertanyaan.filter((x) => x.id !== q.id) });
    toast({ judul: "Pertanyaan dihapus", isi: q.judul || labelJenis(q.jenis), jenis: "info", aksi: { label: "Urungkan", onKlik: () => setDraf((d) => ({ ...(d ?? tersimpan), pertanyaan: f.pertanyaan })) } });
  };

  const kirim = async () => {
    const g: Record<string, string> = {};
    for (const q of f.pertanyaan) {
      if (q.judul.trim().length < 3) g[q.id] = "Isi judul pertanyaan (minimal 3 karakter).";
      else if (q.judul.length > 120) g[q.id] = "Judul maksimal 120 karakter.";
      else if ((q.jenis === "pilihan" || q.jenis === "centang") && !q.sinkronDivisi && q.id !== "q-iuran") {
        const o = (q.opsi ?? []).map((x) => x.trim());
        if (!o.length || o.some((x) => !x)) g[q.id] = "Setiap opsi harus diisi.";
        else if (new Set(o).size !== o.length) g[q.id] = "Ada opsi yang sama.";
      }
    }
    if (f.periodeSelesai < f.periodeMulai) g["status-periode"] = "Tanggal tutup harus setelah tanggal buka.";
    if (!f.kuota || f.kuota < 1) g["status-kuota"] = "Kuota minimal 1 pendaftar.";
    if (f.judul.trim().length < 5) g["f-judul"] = "Judul formulir minimal 5 karakter.";
    setGalat(g);
    const pertama = Object.keys(g)[0];
    if (pertama) {
      if (pertama.startsWith("status-")) setTab("pengaturan");
      else {
        setTab("pertanyaan");
        if (pertama.startsWith("q-")) setAktif(pertama);
      }
      toast({ judul: "Formulir belum bisa disimpan", isi: `${Object.keys(g).length} isian perlu diperbaiki.`, jenis: "galat" });
      return;
    }
    setSimpan(true);
    try {
      await simpanPengaturan("form:" + w.slug, { ...f, versi: "22 Okt 2026" });
      toast({ judul: "Formulir pendaftaran disimpan", isi: f.dibuka ? "Pendaftar berikutnya mengisi versi terbaru." : "Pendaftaran sedang ditutup.", jenis: "sukses" });
      setDraf(null);
    } finally {
      setSimpan(false);
    }
  };

  const toolbar = (
    <>
      <Button varian="secondary" ukuran="s" ikonKiri={Plus} onClick={() => tambah("singkat")}>
        Pertanyaan
      </Button>
      <Button varian="secondary" ukuran="s" ikonKiri={Heading} onClick={() => tambah("bagian")}>
        Bagian
      </Button>
      <Button varian="secondary" ukuran="s" ikonKiri={Eye} onClick={() => setPratinjau(true)}>
        Pratinjau
      </Button>
    </>
  );

  const panelStatus = (
    <div className="space-y-5">
      <Blok judul="Status pendaftaran" idJudul="fb-status">
        <Switch nyala={f.dibuka} onUbah={(x) => atur({ dibuka: x })} label={f.dibuka ? "Pendaftaran dibuka" : "Pendaftaran ditutup"} keterangan={f.dibuka ? "Tombol Ajukan bergabung aktif di web organisasi" : "Tamu melihat label Pendaftaran ditutup"} />
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-1 2xl:grid-cols-2">
          <Field label="Dibuka" id="fb-mulai">
            {(p) => <Input id={p.id} type="date" value={f.periodeMulai} onChange={(e) => atur({ periodeMulai: e.target.value })} />}
          </Field>
          <Field label="Ditutup" id="fb-selesai" error={galat["status-periode"]}>
            {(p) => <Input id={p.id} type="date" aria-describedby={p.describedBy} invalid={p.invalid} value={f.periodeSelesai} min={f.periodeMulai} onChange={(e) => atur({ periodeSelesai: e.target.value })} />}
          </Field>
        </div>
        <Field label="Kuota pendaftar" id="fb-kuota" error={galat["status-kuota"]} bantuan={`${pendaftar.length} dari ${f.kuota} terisi`}>
          {(p) => <Input id={p.id} type="number" min={1} inputMode="numeric" aria-describedby={p.describedBy} invalid={p.invalid} value={f.kuota || ""} onChange={(e) => atur({ kuota: Number(e.target.value) })} />}
        </Field>
        <fieldset className="min-w-0">
          <legend className="mt-body-s-strong text-text-primary">Tahap seleksi</legend>
          <Radio nama="fb-tahap" nilai="langsung" terpilih={f.tahap === "langsung"} onPilih={() => atur({ tahap: "langsung" })} label="Langsung diterima" />
          <Radio nama="fb-tahap" nilai="tinjau" terpilih={f.tahap === "tinjau"} onPilih={() => atur({ tahap: "tinjau" })} label="Ditinjau pengurus" />
          <Radio nama="fb-tahap" nilai="tinjau-wawancara" terpilih={f.tahap === "tinjau-wawancara"} onPilih={() => atur({ tahap: "tinjau-wawancara" })} label="Ditinjau + wawancara" />
        </fieldset>
      </Blok>
      <Blok judul="Notifikasi" idJudul="fb-notif">
        <Switch nyala={f.notifKetua} onUbah={(x) => atur({ notifKetua: x })} label="Beri tahu Ketua & Sekretaris" keterangan="Setiap ada pendaftar baru" />
        <Switch nyala={f.emailKonfirmasi} onUbah={(x) => atur({ emailKonfirmasi: x })} label="Email konfirmasi ke pendaftar" />
        <Switch nyala={f.pengingatWa} onUbah={(x) => atur({ pengingatWa: x })} label="Pengingat WhatsApp jadwal wawancara" />
      </Blok>
    </div>
  );

  const respons = (
    <div className="space-y-5">
      <div className="grid grid-cols-2 gap-3 md:gap-4 xl:grid-cols-4">
        <Stat angka={String(pendaftar.length)} label="Total respons" sub={`Kuota ${f.kuota}`} />
        <Stat angka={String(pendaftar.filter((p) => p.status === "menunggu").length)} label="Menunggu" subNada="maroon" sub="Perlu ditinjau" />
        <Stat angka={String(pendaftar.filter((p) => p.status === "wawancara").length)} label="Wawancara" />
        <Stat angka={String(pendaftar.filter((p) => p.status === "diterima").length)} label="Diterima" />
      </div>
      <Blok judul="Divisi pilihan" ikon={Users} idJudul="fb-divisi" tautan={{ label: "Tinjau pendaftar", href: `${w.base}/members?tab=pendaftar` }}>
        <ul className="space-y-3">
          {namaDivisi.map((d) => {
            const n = pendaftar.filter((p) => p.divisi === d).length;
            const persen = pendaftar.length ? Math.round((n / pendaftar.length) * 100) : 0;
            return (
              <li key={d}>
                <div className="mt-body-s flex justify-between gap-3">
                  <span className="min-w-0 truncate text-text-primary">{d}</span>
                  <span className="shrink-0 tabular-nums text-text-secondary">
                    {n} · {persen}%
                  </span>
                </div>
                <div className="mt-1 h-2 overflow-hidden rounded-full bg-bg-surface-sunken" role="presentation">
                  <div className="h-full rounded-full bg-chart-seri-1" style={{ width: `${persen}%` }} />
                </div>
              </li>
            );
          })}
        </ul>
      </Blok>
    </div>
  );

  const kartuQ = (q: Pertanyaan, i: number) => {
    const buka = aktif === q.id;
    const Ikon = JENIS.find((j) => j.nilai === q.jenis)?.ikon ?? Type;
    const pakaiOpsi = q.jenis === "pilihan" || q.jenis === "centang";
    const terkunciOpsi = q.sinkronDivisi || q.id === "q-iuran";
    return (
      <li key={q.id}>
        <Kartu className={cn("overflow-hidden", buka && "border-border-focus", galat[q.id] && "border-status-danger-border")}>
          <button
            type="button"
            aria-expanded={buka}
            onClick={() => setAktif(buka ? null : q.id)}
            className="flex min-h-14 w-full items-center gap-3 px-4 text-left hover:bg-bg-hover"
          >
            <Ikon size={18} className="shrink-0 text-text-muted" aria-hidden />
            <span className="min-w-0 flex-1">
              <span className={cn("block truncate", q.jenis === "bagian" ? "mt-heading-h4 text-text-heading" : "mt-body-s-strong text-text-primary")}>
                {q.judul || <span className="text-text-muted">Pertanyaan tanpa judul</span>}
                {q.wajib ? <span className="text-status-danger-text"> *</span> : null}
              </span>
              <span className="mt-caption block text-text-muted">
                {i + 1}. {labelJenis(q.jenis)}
                {q.sinkronDivisi ? " · sinkron dengan Divisi" : ""}
              </span>
            </span>
            <ChevronDown size={18} className={cn("shrink-0 text-text-muted transition-transform", buka && "rotate-180")} aria-hidden />
          </button>
          {galat[q.id] && !buka ? <p className="mt-caption px-4 pb-3 text-status-danger-text">{galat[q.id]}</p> : null}
          {buka ? (
            <div className="space-y-4 border-t border-border-default p-4">
              <div className="grid gap-4 md:grid-cols-[minmax(0,1fr)_200px]">
                <Field label={q.jenis === "bagian" ? "Judul bagian" : "Pertanyaan"} id={"judul-" + q.id} wajib maks={120} panjang={q.judul.length} error={galat[q.id]}>
                  {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={q.judul} onChange={(e) => aturQ(q.id, { judul: e.target.value })} />}
                </Field>
                <Field label="Jenis jawaban" id={"jenis-" + q.id}>
                  {(p) => (
                    <Select
                      id={p.id}
                      value={q.jenis}
                      disabled={q.sinkronDivisi || q.id === "q-iuran"}
                      onChange={(e) => {
                        const j = e.target.value as JenisPertanyaan;
                        aturQ(q.id, { jenis: j, opsi: j === "pilihan" || j === "centang" ? (q.opsi?.length ? q.opsi : ["Opsi 1"]) : undefined, wajib: j === "bagian" ? false : q.wajib });
                      }}
                    >
                      {JENIS.map((j) => (
                        <option key={j.nilai} value={j.nilai}>
                          {j.label}
                        </option>
                      ))}
                    </Select>
                  )}
                </Field>
              </div>
              <Field label={q.jenis === "bagian" ? "Deskripsi bagian" : "Teks bantuan"} id={"bantuan-" + q.id} maks={120} panjang={(q.bantuan ?? "").length}>
                {(p) => <Input id={p.id} aria-describedby={p.describedBy} value={q.bantuan ?? ""} onChange={(e) => aturQ(q.id, { bantuan: e.target.value.slice(0, 120) })} />}
              </Field>
              {pakaiOpsi ? (
                <fieldset className="min-w-0 space-y-2">
                  <legend className="mt-body-s-strong flex items-center gap-1.5 text-text-primary">
                    Opsi {terkunciOpsi ? <Lock size={12} className="text-text-muted" aria-hidden /> : null}
                  </legend>
                  {terkunciOpsi ? (
                    <>
                      <ul className="flex flex-wrap gap-2">
                        {opsiTampil(q).map((o) => (
                          <li key={o}>
                            <Badge nada="neutral">{o}</Badge>
                          </li>
                        ))}
                      </ul>
                      <p className="mt-caption text-text-muted">{q.sinkronDivisi ? "Mengikuti Pengaturan · Divisi secara otomatis." : "Nominal mengikuti Pengaturan · Iuran secara otomatis."}</p>
                    </>
                  ) : (
                    <>
                      {(q.opsi ?? []).map((o, oi) => (
                        <div key={oi} className="flex items-center gap-2">
                          {q.jenis === "pilihan" ? <CircleDot size={16} className="shrink-0 text-text-muted" aria-hidden /> : <CheckSquare size={16} className="shrink-0 text-text-muted" aria-hidden />}
                          <Input aria-label={`Opsi ${oi + 1}`} value={o} onChange={(e) => aturQ(q.id, { opsi: q.opsi!.map((x, xi) => (xi === oi ? e.target.value.slice(0, 80) : x)) })} />
                          <button
                            type="button"
                            disabled={(q.opsi?.length ?? 0) <= 1}
                            onClick={() => aturQ(q.id, { opsi: q.opsi!.filter((_, xi) => xi !== oi) })}
                            aria-label={`Hapus opsi ${oi + 1}`}
                            className="inline-flex size-11 shrink-0 items-center justify-center rounded-md text-text-secondary hover:bg-bg-hover disabled:text-text-disabled md:size-9"
                          >
                            <X size={16} aria-hidden />
                          </button>
                        </div>
                      ))}
                      <Button varian="ghost" ukuran="s" ikonKiri={Plus} onClick={() => aturQ(q.id, { opsi: [...(q.opsi ?? []), `Opsi ${(q.opsi?.length ?? 0) + 1}`] })} disabled={(q.opsi?.length ?? 0) >= 12}>
                        Tambah opsi
                      </Button>
                    </>
                  )}
                </fieldset>
              ) : null}
              <div className="flex flex-wrap items-center gap-2 border-t border-border-default pt-3">
                {q.jenis !== "bagian" ? <Switch nyala={q.wajib} onUbah={(x) => aturQ(q.id, { wajib: x })} label="Wajib diisi" className="mr-auto" /> : <span className="mr-auto" />}
                <Button varian="ghost" ukuran="s" ikonKiri={ArrowUp} className="min-w-11" onClick={() => geser(q.id, -1)} disabled={i === 0} aria-label="Naikkan pertanyaan">
                  <span className="sr-only md:not-sr-only">Naik</span>
                </Button>
                <Button varian="ghost" ukuran="s" ikonKiri={ArrowDown} className="min-w-11" onClick={() => geser(q.id, 1)} disabled={i === f.pertanyaan.length - 1} aria-label="Turunkan pertanyaan">
                  <span className="sr-only md:not-sr-only">Turun</span>
                </Button>
                <Button varian="ghost" ukuran="s" ikonKiri={Copy} className="min-w-11" onClick={() => duplikat(q)} aria-label="Duplikat pertanyaan">
                  <span className="sr-only md:not-sr-only">Duplikat</span>
                </Button>
                <Button varian="ghost" ukuran="s" ikonKiri={Trash2} className="min-w-11" onClick={() => hapus(q)} aria-label="Hapus pertanyaan">
                  <span className="sr-only md:not-sr-only">Hapus</span>
                </Button>
              </div>
            </div>
          ) : null}
        </Kartu>
      </li>
    );
  };

  const pertanyaan = (
    <div className="space-y-4">
      <Kartu className="space-y-4 border-t-4 border-t-action-accent p-4 md:p-5">
        <Field label="Judul formulir" id="fb-judul" wajib maks={80} panjang={f.judul.length} error={galat["f-judul"]}>
          {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={f.judul} onChange={(e) => atur({ judul: e.target.value.slice(0, 80) })} />}
        </Field>
        <Field label="Deskripsi" id="fb-desk" maks={300} panjang={f.deskripsi.length}>
          {(p) => <Textarea id={p.id} rows={2} aria-describedby={p.describedBy} value={f.deskripsi} onChange={(e) => atur({ deskripsi: e.target.value.slice(0, 300) })} />}
        </Field>
      </Kartu>
      <Kartu className="p-4">
        <p className="mt-body-s-strong flex items-center gap-1.5 text-text-primary">
          <Lock size={14} className="text-text-muted" aria-hidden /> Data akun — terkunci & terisi otomatis
        </p>
        <ul className="mt-2 flex flex-wrap gap-2">
          {DATA_AKUN_OTOMATIS.map((d) => (
            <li key={d}>
              <Badge nada="neutral">{d}</Badge>
            </li>
          ))}
        </ul>
        <p className="mt-caption mt-2 text-text-muted">Pendaftar tidak perlu mengetik ulang data dari akun kampus.</p>
      </Kartu>
      <ol className="space-y-3">{f.pertanyaan.map(kartuQ)}</ol>
    </div>
  );

  return (
    <div className="space-y-5">
      <KepalaTab judul="Form pendaftaran" deskripsi={`Versi tersimpan ${tersimpan.versi} · ${f.dibuka ? `dibuka sampai ${tanggalPenuh(f.periodeSelesai)}` : "pendaftaran ditutup"}.`} />
      <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar baris={5} />}>
        <Tab
          label="Bagian formulir"
          aktif={tab}
          onPilih={setTab}
          item={[
            { id: "pertanyaan", label: "Pertanyaan", hitungan: f.pertanyaan.filter((q) => q.jenis !== "bagian").length },
            { id: "respons", label: "Respons", hitungan: pendaftar.length },
            { id: "pengaturan", label: "Pengaturan" },
          ]}
        />
        {tab === "respons" ? (
          respons
        ) : (
          <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_56px_320px]">
            <div className={cn("min-w-0", tab === "pengaturan" && "hidden xl:block")}>
              {/* Tablet: toolbar menempel di atas daftar */}
              <div className="sticky top-16 z-10 mb-3 hidden gap-2 rounded-xl border border-border-default bg-bg-surface p-2 md:flex xl:hidden">{toolbar}</div>
              {pertanyaan}
            </div>
            {/* Desktop: toolbar melayang di samping */}
            <div className="hidden xl:block">
              <div data-surface="raised" className="sticky top-20 flex flex-col gap-1 rounded-xl border border-border-default bg-bg-surface-raised p-1 shadow-md">
                {(
                  [
                    ["Tambah pertanyaan", Plus, () => tambah("singkat")],
                    ["Tambah bagian", Heading, () => tambah("bagian")],
                    ["Pratinjau formulir", Eye, () => setPratinjau(true)],
                  ] as const
                ).map(([l, I, fn]) => (
                  <button key={l} type="button" onClick={fn} aria-label={l} title={l} className="inline-flex size-12 items-center justify-center rounded-lg text-text-secondary hover:bg-bg-hover hover:text-text-primary">
                    <I size={20} aria-hidden />
                  </button>
                ))}
              </div>
            </div>
            <div className={cn("min-w-0", tab !== "pengaturan" && "hidden xl:block")}>{panelStatus}</div>
          </div>
        )}
        {/* HP: bar aksi bawah */}
        {tab === "pertanyaan" ? (
          <div data-surface="raised" className="sticky bottom-[calc(56px+env(safe-area-inset-bottom)+72px)] z-20 -mx-4 flex justify-around gap-1 border-t border-border-default bg-bg-surface px-2 py-2 md:hidden [&>*]:min-w-0 [&>*]:flex-1 [&>*]:px-2 max-[359px]:[&_svg]:hidden">
            {toolbar}
          </div>
        ) : null}
        <BarSimpan keterangan={draf ? "Ada perubahan yang belum disimpan." : `Tersimpan · versi ${tersimpan.versi}`}>
          <Button varian="secondary" disabled={!draf} onClick={() => (setDraf(null), setGalat({}))}>
            Batalkan
          </Button>
          <Button memuat={simpan} disabled={!draf} onClick={kirim}>
            Simpan formulir
          </Button>
        </BarSimpan>
      </KeadaanMuat>
      <Modal buka={pratinjau} onTutup={() => setPratinjau(false)} judul={f.judul || "Pratinjau formulir"} deskripsi="Tampilan untuk pendaftar (tidak bisa dikirim)" lebar="l">
        <div className="space-y-4">
          {f.deskripsi ? <p className="mt-body-s text-text-secondary">{f.deskripsi}</p> : null}
          <div className="rounded-lg bg-bg-surface-sunken p-3">
            <p className="mt-caption text-text-muted">Terisi otomatis dari akun: {DATA_AKUN_OTOMATIS.join(", ")}</p>
          </div>
          {f.pertanyaan.map((q) =>
            q.jenis === "bagian" ? (
              <div key={q.id} className="border-t border-border-default pt-4">
                <h3 className="mt-heading-h4 text-text-heading">{q.judul}</h3>
                {q.bantuan ? <p className="mt-body-s text-text-secondary">{q.bantuan}</p> : null}
              </div>
            ) : (
              <div key={q.id} className="space-y-1.5">
                <p className="mt-body-s-strong text-text-primary">
                  {q.judul}
                  {q.wajib ? <span className="text-status-danger-text"> *</span> : null}
                </p>
                {q.bantuan && q.jenis !== "centang" ? <p className="mt-caption text-text-muted">{q.bantuan}</p> : null}
                {q.jenis === "singkat" ? <Input aria-label={q.judul} disabled /> : null}
                {q.jenis === "paragraf" ? <Textarea aria-label={q.judul} rows={3} disabled /> : null}
                {q.jenis === "unggah" ? <div className="mt-body-s rounded-md border border-dashed border-border-default px-3 py-4 text-center text-text-muted">Pilih berkas…</div> : null}
                {q.jenis === "pilihan"
                  ? opsiTampil(q).map((o) => <Radio key={o} nama={"pv-" + q.id} nilai={o} terpilih={false} onPilih={() => undefined} label={o} />)
                  : null}
                {q.jenis === "centang" ? opsiTampil(q).map((o) => <Checkbox key={o} centang={false} onUbah={() => undefined} label={o} />) : null}
              </div>
            ),
          )}
        </div>
      </Modal>
    </div>
  );
}
