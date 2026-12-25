"use client";

import { useMemo, useState } from "react";
import { CheckCheck, Clock, Megaphone, Paperclip, Send, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Badge, ChipPeran } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { ChipFilter, FilterBar } from "@/components/ui/Filter";
import { Field, Input, RingkasanError, Select, Switch, Textarea } from "@/components/ui/Form";
import { Kartu } from "@/components/ui/Kartu";
import { UnggahBerkas } from "@/components/ui/Lainnya";
import { Menu } from "@/components/ui/Menu";
import { Modal } from "@/components/ui/Modal";
import { Segmented } from "@/components/ui/Navigasi";
import { EmptyState, KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { useToast } from "@/components/ui/Toast";
import { useWorkspace } from "@/components/shell/Workspace";
import { formatAngka, tanggalPenuh } from "@/lib/format";
import { HARI_INI_ISO } from "@/lib/hariIni";
import { useMuat } from "@/services/inti";
import { hapusPengumuman, kirimPengumuman, useAnggota, useDivisi, usePengumuman } from "@/services/workspace";
import type { Pengumuman } from "@/data/workspace";
import { KepalaTab, untukSaya } from "./Bersama";

const MAKS_JUDUL = 80;
const MAKS_ISI = 1000;

/** Modal tulis pengumuman (S09b) — dipakai juga dari Ringkasan pengurus. */
export function ModalTulisPengumuman({ buka, onTutup }: { buka: boolean; onTutup: () => void }) {
  const w = useWorkspace();
  const toast = useToast();
  const [divisi] = useDivisi(w.slug);
  const anggota = useAnggota(w.slug);
  // Kepala divisi (bukan pengurus inti) hanya boleh mengirim ke divisinya sendiri (§4).
  const hanyaDivisi = !w.pengurus && w.keanggotaan.divisi;
  const opsiUntuk = hanyaDivisi ? [w.keanggotaan.divisi!] : ["Semua anggota", ...divisi.map((d) => d.nama)];
  const [judul, setJudul] = useState("");
  const [isi, setIsi] = useState("");
  const [untuk, setUntuk] = useState(opsiUntuk[0]!);
  const [lampiran, setLampiran] = useState<string[]>([]);
  const [kapan, setKapan] = useState<"sekarang" | "jadwal">("sekarang");
  const [jadwal, setJadwal] = useState(`${HARI_INI_ISO}T19:00`);
  const [wa, setWa] = useState(false);
  const [galat, setGalat] = useState<{ id: string; pesan: string }[]>([]);
  const [kirim, setKirim] = useState(false);

  const aktif = anggota.filter((a) => a.status === "aktif");
  const penerima = untuk === "Semua anggota" ? aktif.length : aktif.filter((a) => a.divisi === untuk).length;
  const err = (id: string) => galat.find((g) => g.id === id)?.pesan;

  const reset = () => {
    setJudul("");
    setIsi("");
    setLampiran([]);
    setKapan("sekarang");
    setWa(false);
    setGalat([]);
  };

  const kirimkan = async () => {
    const g: { id: string; pesan: string }[] = [];
    if (judul.trim().length < 5) g.push({ id: "pg-judul", pesan: "Judul minimal 5 karakter." });
    if (judul.length > MAKS_JUDUL) g.push({ id: "pg-judul", pesan: `Judul maksimal ${MAKS_JUDUL} karakter.` });
    if (isi.trim().length < 10) g.push({ id: "pg-isi", pesan: "Isi pengumuman minimal 10 karakter." });
    if (isi.length > MAKS_ISI) g.push({ id: "pg-isi", pesan: `Isi maksimal ${MAKS_ISI} karakter.` });
    if (kapan === "jadwal" && jadwal <= `${HARI_INI_ISO}T00:00`) g.push({ id: "pg-jadwal", pesan: "Pilih waktu kirim mulai hari ini." });
    setGalat(g);
    if (g.length) return;
    setKirim(true);
    try {
      await kirimPengumuman(w.slug, {
        judul: judul.trim(),
        isi: isi.trim(),
        penulis: w.persona.nama,
        peranPenulis: w.namaPeran,
        warnaPeran: w.keanggotaan.warnaPeran,
        untuk,
        lampiran: lampiran[0],
        penerima,
        dariInti: w.pengurus,
        jadwal: kapan === "jadwal" ? jadwal : undefined,
        pengingatWa: wa,
      });
      toast({
        judul: kapan === "jadwal" ? "Pengumuman dijadwalkan" : "Pengumuman terkirim",
        isi:
          kapan === "jadwal"
            ? `Terkirim otomatis ${tanggalPenuh(jadwal.slice(0, 10))} pukul ${jadwal.slice(11).replace(":", ".")} WIB ke ${formatAngka(penerima)} anggota.`
            : `Dikirim ke ${formatAngka(penerima)} anggota${wa ? " + pengingat WhatsApp" : ""}.`,
        jenis: "sukses",
      });
      reset();
      onTutup();
    } catch {
      toast({ judul: "Pengumuman gagal dikirim", isi: "Periksa koneksi lalu coba lagi.", jenis: "galat" });
    } finally {
      setKirim(false);
    }
  };

  return (
    <Modal
      buka={buka}
      onTutup={onTutup}
      judul="Tulis pengumuman"
      deskripsi={`Dikirim sebagai ${w.persona.nama} · ${w.namaPeran}`}
      lebar="l"
      kaki={
        <>
          <Button varian="secondary" onClick={onTutup}>
            Batal
          </Button>
          <Button ikonKiri={kapan === "jadwal" ? Clock : Send} memuat={kirim} onClick={kirimkan}>
            {kapan === "jadwal" ? "Jadwalkan" : "Kirim sekarang"}
          </Button>
        </>
      }
    >
      <div className="space-y-4">
        <RingkasanError galat={galat} />
        <Field label="Judul" id="pg-judul" wajib maks={MAKS_JUDUL} panjang={judul.length} error={err("pg-judul")}>
          {(p) => <Input id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} value={judul} onChange={(e) => setJudul(e.target.value)} placeholder="Mis. Rapat pleno Jumat 15.30" />}
        </Field>
        <Field label="Isi pengumuman" id="pg-isi" wajib maks={MAKS_ISI} panjang={isi.length} error={err("pg-isi")}>
          {(p) => <Textarea id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} rows={5} value={isi} onChange={(e) => setIsi(e.target.value)} />}
        </Field>
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Penerima" id="pg-untuk" bantuan={`${formatAngka(penerima)} anggota aktif akan menerima`}>
            {(p) => (
              <Select id={p.id} aria-describedby={p.describedBy} value={untuk} onChange={(e) => setUntuk(e.target.value)} disabled={opsiUntuk.length === 1}>
                {opsiUntuk.map((o) => (
                  <option key={o} value={o}>
                    {o === "Semua anggota" ? o : `Divisi ${o}`}
                  </option>
                ))}
              </Select>
            )}
          </Field>
          <div className="flex min-w-0 flex-col gap-1.5">
            <span className="mt-body-s-strong text-text-primary">Waktu kirim</span>
            <Segmented
              label="Waktu kirim"
              nilai={kapan}
              onUbah={setKapan}
              opsi={[
                { nilai: "sekarang", label: "Sekarang" },
                { nilai: "jadwal", label: "Jadwalkan" },
              ]}
            />
          </div>
        </div>
        {kapan === "jadwal" ? (
          <Field label="Kirim pada" id="pg-jadwal" error={err("pg-jadwal")} bantuan="Waktu WIB">
            {(p) => <Input id={p.id} type="datetime-local" aria-describedby={p.describedBy} invalid={p.invalid} value={jadwal} min={`${HARI_INI_ISO}T00:00`} onChange={(e) => setJadwal(e.target.value)} />}
          </Field>
        ) : null}
        <UnggahBerkas label="Lampiran (opsional)" berkas={lampiran} onUbah={setLampiran} />
        <Switch nyala={wa} onUbah={setWa} label="Kirim pengingat WhatsApp" keterangan="Ringkasan pengumuman dikirim ke grup WA anggota (simulasi)." />
      </div>
    </Modal>
  );
}

type Saring = "semua" | "inti" | "divisi" | "belum";

/** S08b · Pengumuman (anggota: hanya baca) · S09b (pengurus: tulis, penerima, jadwal, pembaca). */
export function HalamanPengumuman() {
  const w = useWorkspace();
  const toast = useToast();
  const { status, ulangi } = useMuat("pengumuman-" + w.slug);
  const pg = usePengumuman(w.slug, w.persona.id);
  const [saring, setSaring] = useState<Saring>("semua");
  const [tulis, setTulis] = useState(false);
  const [hapus, setHapus] = useState<Pengumuman | null>(null);
  const [menghapus, setMenghapus] = useState(false);
  const bolehTulis = w.boleh("pengumuman");

  const milikSaya = useMemo(() => pg.daftar.filter((p) => untukSaya(p, w.keanggotaan, w.pengurus)), [pg.daftar, w.keanggotaan, w.pengurus]);
  const hasil = milikSaya.filter((p) =>
    saring === "inti" ? p.dariInti : saring === "divisi" ? p.untuk !== "Semua anggota" : saring === "belum" ? !pg.dibaca(p.id) && !p.jadwal : true,
  );
  const belum = milikSaya.filter((p) => !pg.dibaca(p.id) && !p.jadwal).length;

  const konfirmasiHapus = async () => {
    if (!hapus) return;
    setMenghapus(true);
    try {
      await hapusPengumuman(w.slug, hapus.id);
      toast({ judul: "Pengumuman dihapus", isi: `"${hapus.judul}" tidak lagi tampil untuk anggota.`, jenis: "sukses" });
      setHapus(null);
    } finally {
      setMenghapus(false);
    }
  };

  return (
    <div className="space-y-5">
      <KepalaTab
        judul="Pengumuman"
        deskripsi={bolehTulis ? "Kirim kabar ke semua anggota atau ke divisi tertentu." : "Kabar resmi dari pengurus dan kepala divisi."}
        aksi={
          <>
            <Button
              varian="secondary"
              ikonKiri={CheckCheck}
              disabled={!belum}
              onClick={() => {
                pg.tandaiSemua();
                toast({ judul: "Semua pengumuman ditandai dibaca", jenis: "sukses" });
              }}
            >
              Tandai semua dibaca
            </Button>
            {bolehTulis ? (
              <Button ikonKiri={Send} onClick={() => setTulis(true)}>
                Tulis pengumuman
              </Button>
            ) : null}
          </>
        }
      />
      <FilterBar>
        {(
          [
            ["semua", "Semua", milikSaya.length],
            ["inti", "Pengurus inti", milikSaya.filter((p) => p.dariInti).length],
            ["divisi", w.pengurus ? "Untuk divisi" : "Divisi saya", milikSaya.filter((p) => p.untuk !== "Semua anggota").length],
            ["belum", "Belum dibaca", belum],
          ] as [Saring, string, number][]
        ).map(([s, l, n]) => (
          <ChipFilter key={s} aktif={saring === s} onUbah={() => setSaring(s)} hitungan={n}>
            {l}
          </ChipFilter>
        ))}
      </FilterBar>

      <KeadaanMuat
        status={status}
        onUlangi={ulangi}
        skeleton={<SkeletonDaftar baris={4} />}
        kosong={
          !hasil.length && (
            <EmptyState
              ikon={Megaphone}
              ringkas={saring !== "semua"}
              judul={saring === "belum" ? "Semua pengumuman sudah kamu baca" : "Belum ada pengumuman"}
              isi={saring === "semua" ? (bolehTulis ? "Tulis pengumuman pertama untuk anggota." : "Pengumuman dari pengurus akan muncul di sini.") : "Coba filter lain."}
              aksi={bolehTulis && saring === "semua" ? <Button onClick={() => setTulis(true)}>Tulis pengumuman</Button> : undefined}
            />
          )
        }
      >
        <ul className="space-y-3">
          {hasil.map((p) => {
            const baru = !pg.dibaca(p.id) && !p.jadwal;
            return (
              <li key={p.id}>
                <Kartu as="article" className="p-4 md:p-5" aria-labelledby={`pg-${p.id}`}>
                  <div className="flex items-start gap-3">
                    <Avatar nama={p.penulis} ukuran="m" />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="mt-body-s-strong text-text-primary">{p.penulis}</span>
                        <ChipPeran nama={p.peranPenulis} warna={p.warnaPeran} />
                        <span className="mt-caption text-text-muted">· {p.waktu}</span>
                        {baru ? (
                          <span className="mt-label-s inline-flex items-center gap-1 text-text-primary">
                            <span className="size-2 rounded-full bg-misc-unread-dot" aria-hidden />
                            Baru
                          </span>
                        ) : null}
                      </div>
                      <h3 id={`pg-${p.id}`} className="mt-heading-h4 mt-2 text-text-heading">
                        {p.judul}
                      </h3>
                      <p className="mt-body-m mt-1 whitespace-pre-line text-text-secondary">{p.isi}</p>
                      {p.lampiran ? (
                        <button
                          type="button"
                          onClick={() => toast({ judul: "Unduhan lampiran dimulai", isi: `${p.lampiran} (simulasi — tidak ada berkas sungguhan).`, jenis: "info" })}
                          className="mt-body-s-strong mt-3 inline-flex min-h-11 max-w-full items-center gap-2 rounded-md border border-border-default px-3 text-text-link hover:bg-bg-hover md:min-h-9"
                        >
                          <Paperclip size={16} aria-hidden className="shrink-0" />
                          <span className="truncate" title={p.lampiran}>
                            {p.lampiran}
                          </span>
                        </button>
                      ) : null}
                      <div className="mt-3 flex flex-wrap items-center gap-2">
                        <Badge nada="neutral">{p.untuk === "Semua anggota" ? "Semua anggota" : `Divisi ${p.untuk}`}</Badge>
                        {p.jadwal ? (
                          <Badge nada="info">
                            Terjadwal {tanggalPenuh(p.jadwal.slice(0, 10))} · {p.jadwal.slice(11).replace(":", ".")}
                          </Badge>
                        ) : null}
                        {w.pengurus && !p.jadwal ? (
                          <span className="mt-caption text-text-muted">
                            Dibaca {formatAngka(p.dibaca)} dari {formatAngka(p.penerima)}
                          </span>
                        ) : null}
                        {p.pengingatWa ? <span className="mt-caption text-text-muted">· pengingat WA aktif</span> : null}
                        <span className="flex-1" />
                        {baru ? (
                          <Button varian="ghost" ukuran="s" onClick={() => pg.tandai(p.id)}>
                            Tandai dibaca
                          </Button>
                        ) : null}
                      </div>
                    </div>
                    {bolehTulis && (w.pengurus || p.penulis === w.persona.nama) ? (
                      <Menu label={`Aksi untuk ${p.judul}`} item={[{ label: "Hapus pengumuman", ikon: Trash2, bahaya: true, onPilih: () => setHapus(p) }]} />
                    ) : null}
                  </div>
                </Kartu>
              </li>
            );
          })}
        </ul>
      </KeadaanMuat>

      {bolehTulis ? <ModalTulisPengumuman buka={tulis} onTutup={() => setTulis(false)} /> : null}
      <Modal
        buka={!!hapus}
        onTutup={() => setHapus(null)}
        judul="Hapus pengumuman?"
        deskripsi="Pengumuman hilang dari daftar semua anggota. Tindakan ini tidak bisa dibatalkan."
        hpPenuh={false}
        kaki={
          <>
            <Button varian="secondary" onClick={() => setHapus(null)}>
              Batal
            </Button>
            <Button varian="danger" memuat={menghapus} onClick={konfirmasiHapus}>
              Hapus
            </Button>
          </>
        }
      >
        <p className="mt-body-m text-text-secondary">&ldquo;{hapus?.judul}&rdquo;</p>
      </Modal>
    </div>
  );
}
