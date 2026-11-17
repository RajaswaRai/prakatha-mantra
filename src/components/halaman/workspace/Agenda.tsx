"use client";

import { useMemo, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CalendarDays, CalendarPlus, Check, ClipboardCheck, ExternalLink, History, List, MapPin, Send, X } from "lucide-react";
import { Badge, BadgeStatus } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Checkbox, Field, Input, Radio, RingkasanError, Select } from "@/components/ui/Form";
import { Blok, BlokTanggal, Kartu } from "@/components/ui/Kartu";
import { Kalender, type ItemKalender } from "@/components/ui/Kalender";
import { Modal } from "@/components/ui/Modal";
import { Segmented } from "@/components/ui/Navigasi";
import { EmptyState, KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { useToast } from "@/components/ui/Toast";
import { useWorkspace } from "@/components/shell/Workspace";
import { keTanggal, tanggalPendek, tanggalPenuh } from "@/lib/format";
import { HARI_INI_ISO } from "@/lib/hariIni";
import { useSimpanan } from "@/lib/store";
import { useMuat } from "@/services/inti";
import { buatAgenda, terbitkanAgenda, useAgenda, useAnggota, useDivisi, useKehadiran } from "@/services/workspace";
import { RIWAYAT_HADIR, type AgendaInternal } from "@/data/workspace";
import { KepalaTab, agendaTerlihat, akanDatang } from "./Bersama";

/** S08c Agenda (Hadir / Tidak bisa, tugas panitia, riwayat) · S09c Acara & agenda (buat, presensi, terbitkan draf). */
export function HalamanAgenda() {
  const w = useWorkspace();
  const toast = useToast();
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const { status, ulangi } = useMuat("agenda-" + w.slug);
  const semua = useAgenda(w.slug);
  const [hadir, setHadir] = useKehadiran(w.persona.id);
  const bolehBuat = w.boleh("acara");
  const [tampilan, setTampilan] = useState<"daftar" | "kalender">("daftar");
  const [bulan, setBulan] = useState(() => new Date(2026, 9, 1));
  const [tgl, setTgl] = useState(HARI_INI_ISO);
  const [buat, setBuat] = useState(() => sp.get("buat") === "1" && bolehBuat);
  const [presensi, setPresensi] = useState<AgendaInternal | null>(null);
  const [proses, setProses] = useState<string | null>(null);

  const terlihat = useMemo(() => semua.filter((a) => agendaTerlihat(a, w.keanggotaan, w.pengurus)), [semua, w.keanggotaan, w.pengurus]);
  const mendatang = terlihat.filter((a) => akanDatang(a.tanggal));
  const lewat = terlihat.filter((a) => !akanDatang(a.tanggal));
  const daftar = tampilan === "kalender" ? terlihat.filter((a) => a.tanggal === tgl) : mendatang;

  const peta = useMemo(() => {
    const m: Record<string, ItemKalender[]> = {};
    for (const a of terlihat) (m[a.tanggal] ??= []).push({ judul: a.judul, kategori: w.org.kategori, kudaftar: hadir[a.id] === "hadir" });
    return m;
  }, [terlihat, w.org.kategori, hadir]);

  const tutupBuat = () => {
    setBuat(false);
    if (sp.get("buat")) router.replace(pathname);
  };

  const jawab = (a: AgendaInternal, s: "hadir" | "tidak-hadir") => {
    setHadir((h) => ({ ...h, [a.id]: s }));
    toast({ judul: s === "hadir" ? "Kehadiran dikonfirmasi" : "Ketidakhadiran tercatat", isi: `${a.judul} · ${tanggalPenuh(a.tanggal)}`, jenis: "sukses" });
  };

  const terbitkan = async (a: AgendaInternal) => {
    setProses(a.id);
    try {
      await terbitkanAgenda(w.slug, a.id);
      toast({ judul: "Agenda diterbitkan", isi: `"${a.judul}" kini terlihat oleh ${a.untuk === "Semua anggota" ? "semua anggota" : `Divisi ${a.untuk}`}.`, jenis: "sukses" });
    } finally {
      setProses(null);
    }
  };

  const kartu = (a: AgendaInternal) => {
    const jwb = hadir[a.id];
    const tugas = a.tugasPanitia && (w.pengurus || a.petugas?.includes(w.persona.id));
    const datang = akanDatang(a.tanggal);
    return (
      <li key={a.id}>
        <Kartu as="article" className="p-4 md:p-5" aria-labelledby={`ag-${a.id}`}>
          <div className="flex gap-4">
            <BlokTanggal iso={a.tanggal} />
            <div className="min-w-0 flex-1 space-y-2">
              <div className="flex flex-wrap items-center gap-1.5">
                <BadgeStatus grup="visibilitas-acara" status={a.jenis} />
                {a.status === "draf" ? <BadgeStatus grup="artikel" status="draft" /> : null}
                <Badge nada="neutral">{a.untuk === "Semua anggota" ? "Semua anggota" : `Divisi ${a.untuk}`}</Badge>
              </div>
              <h3 id={`ag-${a.id}`} className="mt-heading-h4 text-text-heading">
                {a.judul}
              </h3>
              <p className="mt-body-s flex flex-wrap items-center gap-x-3 gap-y-1 text-text-secondary">
                <span>{a.waktu}</span>
                <span className="inline-flex items-center gap-1">
                  <MapPin size={14} aria-hidden /> {a.lokasi}
                </span>
                {w.pengurus ? <span>· Peserta {a.peserta}</span> : null}
              </p>
              {tugas ? (
                <p className="mt-body-s rounded-md border border-status-brand-border bg-status-brand-bg px-3 py-2 text-status-brand-text">
                  <strong>{w.pengurus ? "Tugas panitia" : "Tugas panitiamu"}:</strong> {a.tugasPanitia}
                </p>
              ) : null}
              <div className="flex flex-col gap-2 pt-1 sm:flex-row sm:flex-wrap sm:items-center [&>*]:w-full sm:[&>*]:w-auto">
                {datang && a.status === "terbit" && !w.pengurus ? (
                  jwb ? (
                    <>
                      <BadgeStatus grup="rsvp" status={jwb} label={jwb === "hadir" ? "Kamu akan hadir" : "Kamu tidak bisa hadir"} />
                      <Button varian="ghost" ukuran="s" onClick={() => jawab(a, jwb === "hadir" ? "tidak-hadir" : "hadir")}>
                        {jwb === "hadir" ? "Ubah: tidak bisa hadir" : "Ubah: hadir"}
                      </Button>
                    </>
                  ) : (
                    <>
                      <Button ukuran="s" ikonKiri={Check} onClick={() => jawab(a, "hadir")} aria-label={`Hadir di ${a.judul}`}>
                        Hadir
                      </Button>
                      <Button ukuran="s" varian="secondary" ikonKiri={X} onClick={() => jawab(a, "tidak-hadir")} aria-label={`Tidak bisa hadir di ${a.judul}`}>
                        Tidak bisa
                      </Button>
                    </>
                  )
                ) : null}
                {a.status === "draf" && bolehBuat ? (
                  <Button ukuran="s" ikonKiri={Send} memuat={proses === a.id} onClick={() => terbitkan(a)}>
                    Terbitkan
                  </Button>
                ) : null}
                {bolehBuat && a.status === "terbit" ? (
                  <Button ukuran="s" varian="secondary" ikonKiri={ClipboardCheck} onClick={() => setPresensi(a)}>
                    Peserta & presensi
                  </Button>
                ) : null}
                {a.acaraId ? (
                  <Button ukuran="s" varian="ghost" ikonKanan={ExternalLink} href={`/dashboard/events/${a.acaraId}`}>
                    Halaman acara
                  </Button>
                ) : null}
              </div>
            </div>
          </div>
        </Kartu>
      </li>
    );
  };

  return (
    <div className="space-y-5">
      <KepalaTab
        judul={w.pengurus ? "Acara & agenda" : "Agenda"}
        deskripsi={w.pengurus ? "Buat agenda internal, kelola presensi, dan terbitkan draf." : "Konfirmasi kehadiranmu agar panitia bisa menyiapkan tempat & konsumsi."}
        aksi={
          bolehBuat ? (
            <Button ikonKiri={CalendarPlus} onClick={() => setBuat(true)}>
              Buat agenda
            </Button>
          ) : undefined
        }
      />
      <Segmented
        label="Tampilan agenda"
        nilai={tampilan}
        onUbah={setTampilan}
        opsi={[
          { nilai: "daftar", label: "Daftar", ikon: List },
          { nilai: "kalender", label: "Kalender", ikon: CalendarDays },
        ]}
      />
      <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar tipe="kartu" baris={3} />}>
        <div className="grid gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
          <div className="min-w-0 space-y-4">
            {tampilan === "kalender" ? (
              <>
                <Kalender bulan={bulan} onGantiBulan={setBulan} terpilih={tgl} onPilih={setTgl} hariIni={HARI_INI_ISO} acara={peta} judul={`Kalender ${w.org.singkatan}`} />
                <h3 className="mt-heading-h4 text-text-heading">{tanggalPenuh(tgl)}</h3>
              </>
            ) : null}
            {daftar.length ? (
              <ul className="space-y-3">{daftar.map(kartu)}</ul>
            ) : (
              <EmptyState
                ikon={CalendarDays}
                ringkas={tampilan === "kalender"}
                judul={tampilan === "kalender" ? "Tidak ada agenda di tanggal ini" : "Belum ada agenda mendatang"}
                isi={tampilan === "kalender" ? "Pilih tanggal lain di kalender." : bolehBuat ? "Buat agenda pertama untuk anggota." : "Agenda dari pengurus akan muncul di sini."}
                aksi={bolehBuat && tampilan === "daftar" ? <Button onClick={() => setBuat(true)}>Buat agenda</Button> : undefined}
              />
            )}
            {tampilan === "daftar" && lewat.length ? (
              <details className="group">
                <summary className="mt-body-s-strong inline-flex min-h-11 cursor-pointer items-center rounded-md text-text-link hover:underline">Sudah lewat ({lewat.length})</summary>
                <ul className="mt-3 space-y-3">{lewat.map(kartu)}</ul>
              </details>
            ) : null}
          </div>
          <div className="min-w-0 space-y-5">
            {!w.pengurus ? (
              <Blok judul="Riwayat kehadiran" ikon={History} idJudul="ag-rw">
                <ul className="space-y-3">
                  {RIWAYAT_HADIR.map((r) => (
                    <li key={r.judul} className="flex items-start gap-3">
                      <div className="min-w-0 flex-1">
                        <p className="mt-body-s-strong text-text-primary">{r.judul}</p>
                        <p className="mt-caption text-text-muted">{tanggalPenuh(r.tanggal)}</p>
                      </div>
                      <BadgeStatus grup="rsvp" status={r.status} />
                    </li>
                  ))}
                </ul>
                <p className="mt-caption text-text-muted">Kehadiran 2 dari 3 agenda terakhir.</p>
              </Blok>
            ) : (
              <Blok judul="Ringkasan" ikon={CalendarDays} idJudul="ag-rk">
                <dl className="mt-body-s grid grid-cols-2 gap-3">
                  <div>
                    <dt className="text-text-muted">Mendatang</dt>
                    <dd className="mt-heading-h3 text-text-heading">{mendatang.length}</dd>
                  </div>
                  <div>
                    <dt className="text-text-muted">Draf</dt>
                    <dd className="mt-heading-h3 text-text-heading">{terlihat.filter((a) => a.status === "draf").length}</dd>
                  </div>
                </dl>
                <p className="mt-caption text-text-muted">Agenda publik juga tampil di menu Acara kampus. Agenda internal hanya untuk anggota.</p>
              </Blok>
            )}
          </div>
        </div>
      </KeadaanMuat>
      {bolehBuat ? <ModalBuatAgenda buka={buat} onTutup={tutupBuat} /> : null}
      <ModalPresensi a={presensi} onTutup={() => setPresensi(null)} />
    </div>
  );
}

function ModalBuatAgenda({ buka, onTutup }: { buka: boolean; onTutup: () => void }) {
  const w = useWorkspace();
  const toast = useToast();
  const [divisi] = useDivisi(w.slug);
  const opsiUntuk = w.pengurus || !w.keanggotaan.divisi ? ["Semua anggota", ...divisi.map((d) => d.nama)] : [w.keanggotaan.divisi];
  const [judul, setJudul] = useState("");
  const [tanggal, setTanggal] = useState("2026-10-29");
  const [mulai, setMulai] = useState("15:30");
  const [selesai, setSelesai] = useState("17:00");
  const [lokasi, setLokasi] = useState("");
  const [untuk, setUntuk] = useState(opsiUntuk[0]!);
  const [jenis, setJenis] = useState<"internal" | "publik">("internal");
  const [galat, setGalat] = useState<{ id: string; pesan: string }[]>([]);
  const [simpan, setSimpan] = useState<"draf" | "terbit" | null>(null);
  const err = (id: string) => galat.find((g) => g.id === id)?.pesan;

  const kirim = async (status: "draf" | "terbit") => {
    const g: { id: string; pesan: string }[] = [];
    if (judul.trim().length < 5) g.push({ id: "ab-judul", pesan: "Nama agenda minimal 5 karakter." });
    if (judul.length > 80) g.push({ id: "ab-judul", pesan: "Nama agenda maksimal 80 karakter." });
    if (!tanggal || tanggal < HARI_INI_ISO) g.push({ id: "ab-tanggal", pesan: "Pilih tanggal mulai hari ini." });
    if (selesai && mulai && selesai <= mulai) g.push({ id: "ab-selesai", pesan: "Jam selesai harus setelah jam mulai." });
    if (lokasi.trim().length < 2) g.push({ id: "ab-lokasi", pesan: "Isi lokasi, mis. Ruang C.108 atau Zoom." });
    setGalat(g);
    if (g.length) return;
    setSimpan(status);
    try {
      await buatAgenda(w.slug, {
        judul: judul.trim(),
        tanggal,
        waktu: `${mulai.replace(":", ".")}${selesai ? "–" + selesai.replace(":", ".") : ""} WIB`,
        lokasi: lokasi.trim(),
        untuk,
        dibuat: w.persona.nama,
        status,
        jenis,
        peserta: "0 akan hadir",
      });
      toast({
        judul: status === "terbit" ? "Agenda diterbitkan" : "Agenda disimpan sebagai draf",
        isi: `${judul.trim()} · ${tanggalPenuh(tanggal)}`,
        jenis: "sukses",
      });
      setJudul("");
      setLokasi("");
      setGalat([]);
      onTutup();
    } finally {
      setSimpan(null);
    }
  };

  return (
    <Modal
      buka={buka}
      onTutup={onTutup}
      judul="Buat agenda"
      deskripsi="Agenda internal hanya terlihat oleh anggota. Agenda publik juga tampil di Acara kampus."
      kaki={
        <>
          <Button varian="secondary" memuat={simpan === "draf"} onClick={() => kirim("draf")}>
            Simpan draf
          </Button>
          <Button memuat={simpan === "terbit"} onClick={() => kirim("terbit")}>
            Terbitkan
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <RingkasanError galat={galat} />
        <Field label="Nama agenda" id="ab-judul" wajib maks={80} panjang={judul.length} error={err("ab-judul")}>
          {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={judul} onChange={(e) => setJudul(e.target.value)} placeholder="Mis. Rapat evaluasi DesignLab" />}
        </Field>
        <div className="grid gap-4 sm:grid-cols-3">
          <Field label="Tanggal" id="ab-tanggal" wajib error={err("ab-tanggal")}>
            {(p) => <Input id={p.id} type="date" min={HARI_INI_ISO} aria-describedby={p.describedBy} invalid={p.invalid} value={tanggal} onChange={(e) => setTanggal(e.target.value)} />}
          </Field>
          <Field label="Mulai" id="ab-mulai" wajib>
            {(p) => <Input id={p.id} type="time" value={mulai} onChange={(e) => setMulai(e.target.value)} />}
          </Field>
          <Field label="Selesai" id="ab-selesai" error={err("ab-selesai")}>
            {(p) => <Input id={p.id} type="time" aria-describedby={p.describedBy} invalid={p.invalid} value={selesai} onChange={(e) => setSelesai(e.target.value)} />}
          </Field>
        </div>
        <Field label="Lokasi" id="ab-lokasi" wajib error={err("ab-lokasi")}>
          {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={lokasi} onChange={(e) => setLokasi(e.target.value)} placeholder="Ruang C.108 / Zoom" />}
        </Field>
        <Field label="Untuk" id="ab-untuk">
          {(p) => (
            <Select id={p.id} value={untuk} onChange={(e) => setUntuk(e.target.value)} disabled={opsiUntuk.length === 1}>
              {opsiUntuk.map((o) => (
                <option key={o} value={o}>
                  {o === "Semua anggota" ? o : `Divisi ${o}`}
                </option>
              ))}
            </Select>
          )}
        </Field>
        <fieldset className="min-w-0">
          <legend className="mt-body-s-strong text-text-primary">Visibilitas</legend>
          <Radio nama="ab-jenis" nilai="internal" terpilih={jenis === "internal"} onPilih={() => setJenis("internal")} label="Internal" keterangan="Hanya anggota organisasi" />
          <Radio nama="ab-jenis" nilai="publik" terpilih={jenis === "publik"} onPilih={() => setJenis("publik")} label="Publik" keterangan="Juga tampil di Acara kampus (setelah halaman acara dibuat)" />
        </fieldset>
      </div>
    </Modal>
  );
}

/** Peserta & presensi (S09c): centang kehadiran anggota sasaran agenda. */
function ModalPresensi({ a, onTutup }: { a: AgendaInternal | null; onTutup: () => void }) {
  const w = useWorkspace();
  const toast = useToast();
  const anggota = useAnggota(w.slug);
  const [tersimpan, setTersimpan] = useSimpanan<Record<string, string[]>>("presensi:" + w.slug, {});
  const [centang, setCentang] = useState<string[] | null>(null);
  const [menyimpan, setMenyimpan] = useState(false);
  if (!a) return null;
  const sasaran = anggota.filter((x) => x.status === "aktif" && (a.untuk === "Semua anggota" || x.divisi === a.untuk)).slice(0, 24);
  const hadir = centang ?? tersimpan[a.id] ?? [];
  const lewat = keTanggal(a.tanggal) <= keTanggal(HARI_INI_ISO);
  const simpan = async () => {
    setMenyimpan(true);
    await new Promise((r) => setTimeout(r, 400));
    setTersimpan((t) => ({ ...t, [a.id]: hadir }));
    setMenyimpan(false);
    toast({ judul: "Presensi disimpan", isi: `${hadir.length} dari ${sasaran.length} anggota hadir di ${a.judul}.`, jenis: "sukses" });
    setCentang(null);
    onTutup();
  };
  return (
    <Modal
      buka={!!a}
      onTutup={() => {
        setCentang(null);
        onTutup();
      }}
      judul="Peserta & presensi"
      deskripsi={`${a.judul} · ${tanggalPendek(a.tanggal)} · ${a.untuk === "Semua anggota" ? "semua anggota" : `Divisi ${a.untuk}`}`}
      kaki={
        <>
          <Button varian="secondary" onClick={() => setCentang(sasaran.map((s) => s.id))}>
            Tandai semua hadir
          </Button>
          <Button memuat={menyimpan} onClick={simpan}>
            Simpan presensi
          </Button>
        </>
      }
    >
      {!lewat ? <p className="mt-body-s mb-3 rounded-md bg-bg-surface-sunken px-3 py-2 text-text-secondary">Agenda belum berlangsung — presensi bisa diisi sekarang atau saat acara.</p> : null}
      <p className="mt-caption mb-2 text-text-muted">
        {hadir.length} dari {sasaran.length} ditandai hadir{sasaran.length === 24 ? " · menampilkan 24 anggota pertama" : ""}
      </p>
      <ul className="divide-y divide-border-default">
        {sasaran.map((s) => (
          <li key={s.id}>
            <Checkbox
              centang={hadir.includes(s.id)}
              onUbah={(c) => setCentang(c ? [...hadir, s.id] : hadir.filter((x) => x !== s.id))}
              label={s.nama}
              keterangan={`${s.nim} · ${s.divisi}`}
            />
          </li>
        ))}
      </ul>
    </Modal>
  );
}
