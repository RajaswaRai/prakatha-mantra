"use client";

import { useState } from "react";
import { Bell, CalendarDays, ExternalLink, Megaphone, Plus, Trash2 } from "lucide-react";
import { Button, IconButton, TombolGoogle } from "@/components/ui/Button";
import { Badge, BadgeStatus, ChipPeran, Eyebrow, LogoOrg, TagKategori, type Nada } from "@/components/ui/Badge";
import { Avatar, GrupAvatar } from "@/components/ui/Avatar";
import { Checkbox, Field, Input, Search, Select, Switch, Textarea } from "@/components/ui/Form";
import { Modal } from "@/components/ui/Modal";
import { Segmented, Tab } from "@/components/ui/Navigasi";
import { EmptyState, Galat, SkeletonDaftar } from "@/components/ui/Status";
import { KartuAcara, KartuOrganisasi, Stat } from "@/components/ui/Kartu";
import { ChipFilter, FilterBar } from "@/components/ui/Filter";
import { Logo } from "@/components/ui/Lainnya";
import { useToast } from "@/components/ui/Toast";
import { useTema } from "@/lib/tema";
import { hapusSemua, useSimpanan } from "@/lib/store";
import { KUNCI_GAGAL } from "@/services/inti";
import { ORGANISASI } from "@/data/organisasi";
import { ACARA } from "@/data/acara";

const NADA: Nada[] = ["neutral", "brand", "info", "success", "warning", "danger", "accent", "maroon"];

function Bagian({ judul, children }: { judul: string; children: React.ReactNode }) {
  return (
    <section className="space-y-4 border-t border-border-subtle pt-8">
      <h2 className="mt-heading-h3 text-text-heading">{judul}</h2>
      {children}
    </section>
  );
}

export function GaleriKomponen() {
  const { preferensi, aturPreferensi } = useTema();
  const toast = useToast();
  const [gagal, aturGagal] = useSimpanan<boolean>(KUNCI_GAGAL, false);
  const [modal, setModal] = useState(false);
  const [tab, setTab] = useState("ringkasan");
  const [nyala, setNyala] = useState(true);
  const [cek, setCek] = useState(false);
  const [cari, setCari] = useState("");
  const [lebar, setLebar] = useState<"penuh" | "390" | "834">("penuh");
  const [chip, setChip] = useState(true);

  if (lebar !== "penuh") {
    return (
      <main id="konten-utama" className="space-y-4 p-4">
        <Segmented
          label="Lebar pratinjau"
          nilai={lebar}
          onUbah={setLebar}
          opsi={[
            { nilai: "penuh", label: "Penuh" },
            { nilai: "390", label: "390" },
            { nilai: "834", label: "834" },
          ]}
        />
        <iframe
          title={`Galeri komponen di lebar ${lebar}px`}
          src="/dev/komponen"
          width={Number(lebar)}
          className="h-[80dvh] max-w-full rounded-lg border border-border-default bg-bg-page"
        />
      </main>
    );
  }

  return (
    <main id="konten-utama" className="mx-auto max-w-6xl space-y-8 px-4 py-8 md:px-8">
      <header className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <Eyebrow>Hanya mode pengembangan</Eyebrow>
          <h1 className="mt-heading-h1 text-text-heading">Galeri komponen Mantra</h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Segmented
            label="Tema"
            nilai={preferensi}
            onUbah={aturPreferensi}
            opsi={[
              { nilai: "terang", label: "Terang" },
              { nilai: "gelap", label: "Gelap" },
              { nilai: "sistem", label: "Sistem" },
            ]}
          />
          <Segmented
            label="Lebar pratinjau"
            nilai={lebar}
            onUbah={setLebar}
            opsi={[
              { nilai: "penuh", label: "Penuh" },
              { nilai: "390", label: "390" },
              { nilai: "834", label: "834" },
            ]}
          />
        </div>
      </header>

      <div className="flex flex-wrap gap-3 rounded-lg border border-border-default bg-bg-surface p-4">
        <Switch nyala={gagal} onUbah={aturGagal} label="Simulasi gagal memuat" keterangan="Halaman berdata menampilkan state error + Coba lagi" />
        <Button
          varian="secondary"
          ikonKiri={Trash2}
          onClick={() => {
            hapusSemua();
            toast({ judul: "Data demo direset", isi: "Semua perubahan di localStorage dihapus (tema dipertahankan)." });
          }}
        >
          Reset data demo
        </Button>
      </div>

      <Bagian judul="Logo">
        <div className="flex flex-wrap items-center gap-6">
          <Logo href={null} />
          <div data-surface="raised" className="rounded-lg bg-bg-surface-raised p-4">
            <Logo href={null} sub={false} />
          </div>
        </div>
      </Bagian>

      <Bagian judul="Tombol">
        <div className="flex flex-wrap items-center gap-3">
          <Button ikonKiri={Plus}>Primer</Button>
          <Button varian="secondary" ikonKanan={ExternalLink}>Sekunder</Button>
          <Button varian="ghost">Ghost</Button>
          <Button varian="danger">Hapus</Button>
          <Button varian="link">Tautan</Button>
          <Button memuat>Menyimpan…</Button>
          <Button disabled>Nonaktif</Button>
          <Button ukuran="s">Kecil</Button>
          <IconButton ikon={Bell} label="Notifikasi" titik />
          <TombolGoogle />
        </div>
      </Bagian>

      <Bagian judul="Badge & status domain">
        <div className="flex flex-wrap gap-2">
          {NADA.map((n) => (
            <Badge key={n} nada={n}>
              {n}
            </Badge>
          ))}
        </div>
        <div className="flex flex-wrap gap-2">
          <BadgeStatus grup="iuran" status="lunas" />
          <BadgeStatus grup="iuran" status="belum" />
          <BadgeStatus grup="iuran" status="menunggu-verifikasi" />
          <BadgeStatus grup="keanggotaan" status="menunggu" />
          <BadgeStatus grup="dokumen" status="privat" />
          <BadgeStatus grup="artikel" status="review" />
          <BadgeStatus grup="rsvp" status="terdaftar" />
          <BadgeStatus grup="transaksi" status="pengeluaran" />
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <TagKategori kategori="himpunan" />
          <TagKategori kategori="seni" />
          {[0, 1, 2, 3, 4, 5, 6].map((w) => (
            <ChipPeran key={w} nama={`Peran ${w}`} warna={w} />
          ))}
          <LogoOrg kategori="himpunan" teks="TI" />
          <Avatar nama="Raka Aditya" />
          <GrupAvatar nama={["Nadia Azzahra", "Fajar Ramadhan", "Dimas Prasetyo", "Rina Oktaviani"]} total={128} />
        </div>
      </Bagian>

      <Bagian judul="Formulir">
        <div className="grid gap-4 md:grid-cols-2">
          <Field label="Nama kegiatan" wajib bantuan="Maks. 80 karakter" maks={80} panjang={cari.length}>
            {(p) => <Input id={p.id} aria-describedby={p.describedBy} value={cari} onChange={(e) => setCari(e.target.value)} />}
          </Field>
          <Field label="Divisi" error="Pilih salah satu divisi">
            {(p) => (
              <Select id={p.id} aria-describedby={p.describedBy} invalid={p.invalid} defaultValue="">
                <option value="">Pilih divisi</option>
                <option>Riset & Teknologi</option>
              </Select>
            )}
          </Field>
          <Field label="Catatan" className="md:col-span-2">
            {(p) => <Textarea id={p.id} rows={3} placeholder="Tulis catatan…" />}
          </Field>
          <Search nilai={cari} onUbah={setCari} label="Cari organisasi" />
          <div>
            <Switch nyala={nyala} onUbah={setNyala} label="Pengingat WhatsApp" keterangan="H-1 sebelum acara" />
            <Checkbox centang={cek} onUbah={setCek} label="Saya bersedia membayar iuran" />
          </div>
        </div>
      </Bagian>

      <Bagian judul="Navigasi & filter">
        <Tab
          label="Tab contoh"
          aktif={tab}
          onPilih={setTab}
          item={[
            { id: "ringkasan", label: "Ringkasan" },
            { id: "pengumuman", label: "Pengumuman", hitungan: 2 },
            { id: "agenda", label: "Agenda" },
            { id: "anggota", label: "Anggota", hitungan: "6 baru" },
            { id: "pengaturan", label: "Pengaturan" },
          ]}
        />
        <FilterBar>
          <ChipFilter aktif={chip} onUbah={setChip} hitungan={4}>
            Pendaftaran dibuka
          </ChipFilter>
          <ChipFilter aktif={false} onUbah={() => {}}>
            HIMA
          </ChipFilter>
          <ChipFilter aktif={false} onUbah={() => {}}>
            UKM
          </ChipFilter>
        </FilterBar>
      </Bagian>

      <Bagian judul="Kartu">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <Stat angka="128" label="Anggota aktif" sub="+6 pendaftar baru" />
          <Stat angka="Rp12.480.000" label="Saldo kas" />
        </div>
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          <KartuOrganisasi o={ORGANISASI[0]!} href="/organization/hmti" />
          <KartuAcara a={ACARA[3]!} href="/dashboard/events/designlab-2026" terdaftar />
        </div>
      </Bagian>

      <Bagian judul="Keadaan">
        <div className="grid gap-4 md:grid-cols-2">
          <SkeletonDaftar baris={3} />
          <EmptyState judul="Belum ada pengumuman" isi="Pengumuman dari pengurus akan muncul di sini." ikon={Megaphone} />
          <Galat onUlangi={() => toast({ judul: "Memuat ulang…" })} />
          <EmptyState tipe="pencarian" judul="Tidak ada hasil" isi="Coba kata kunci lain." ringkas />
        </div>
      </Bagian>

      <Bagian judul="Modal & toast">
        <div className="flex flex-wrap gap-3">
          <Button onClick={() => setModal(true)} ikonKiri={CalendarDays}>
            Buka modal
          </Button>
          <Button varian="secondary" onClick={() => toast({ judul: "Perubahan disimpan", jenis: "sukses" })}>
            Toast sukses
          </Button>
          <Button varian="secondary" onClick={() => toast({ judul: "Gagal menyimpan", isi: "Coba lagi.", jenis: "galat" })}>
            Toast galat
          </Button>
        </div>
        <Modal
          buka={modal}
          onTutup={() => setModal(false)}
          judul="Daftar DesignLab 2026"
          deskripsi="Sabtu, 24 Okt 2026 · Aula Gedung C"
          kaki={
            <>
              <Button varian="secondary" onClick={() => setModal(false)}>
                Batal
              </Button>
              <Button onClick={() => setModal(false)}>Konfirmasi</Button>
            </>
          }
        >
          <p className="mt-body-m text-text-secondary">Isi modal. Tekan Esc untuk menutup; fokus terkunci di dalam modal.</p>
        </Modal>
      </Bagian>
    </main>
  );
}
