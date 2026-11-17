import type { Kategori } from "./organisasi";

export interface Acara {
  id: string;
  judul: string;
  orgSlug: string;
  penyelenggara: string;
  tanggal: string; // ISO
  waktu: string;
  lokasi: string;
  harga: number; // 0 = gratis
  hargaLabel?: string;
  kuota: number;
  terdaftar: number;
  mode: "Offline" | "Online";
  kategori: Kategori;
  visibilitas: "publik" | "internal";
  deskripsi: string;
  agenda?: [string, string][];
}

export const ACARA: Acara[] = [
  {
    id: "kajian-sabtu-pagi-10",
    judul: "Kajian Sabtu Pagi",
    orgSlug: "afk",
    penyelenggara: "Rohis Al-Fikr",
    tanggal: "2026-10-10",
    waktu: "07.00–09.00 WIB",
    lokasi: "Masjid Kampus",
    harga: 0,
    kuota: 150,
    terdaftar: 92,
    mode: "Offline",
    kategori: "keagamaan",
    visibilitas: "publik",
    deskripsi: "Kajian pekanan terbuka untuk seluruh mahasiswa. Tema: menata niat belajar.",
  },
  {
    id: "bazar-nusa-preneur",
    judul: "Bazar Nusa Preneur",
    orgSlug: "npr",
    penyelenggara: "Nusa Preneur",
    tanggal: "2026-10-17",
    waktu: "10.00–17.00 WIB",
    lokasi: "Plaza Rektorat",
    harga: 0,
    kuota: 500,
    terdaftar: 311,
    mode: "Offline",
    kategori: "kewirausahaan",
    visibilitas: "publik",
    deskripsi: "24 tenant usaha mahasiswa: kuliner, kriya, dan jasa digital.",
  },
  {
    id: "kajian-sabtu-pagi-24",
    judul: "Kajian Sabtu Pagi",
    orgSlug: "afk",
    penyelenggara: "Rohis Al-Fikr",
    tanggal: "2026-10-24",
    waktu: "07.00–09.00 WIB",
    lokasi: "Masjid Kampus",
    harga: 0,
    kuota: 150,
    terdaftar: 64,
    mode: "Offline",
    kategori: "keagamaan",
    visibilitas: "publik",
    deskripsi: "Kajian pekanan terbuka untuk seluruh mahasiswa. Tema: adab berorganisasi.",
  },
  {
    id: "designlab-2026",
    judul: "DesignLab 2026: Ide Jadi Karya",
    orgSlug: "hmti",
    penyelenggara: "HMTI",
    tanggal: "2026-10-24",
    waktu: "09.00–15.00 WIB",
    lokasi: "Aula Gedung C, Universitas Nusantara",
    harga: 0,
    kuota: 250,
    terdaftar: 232,
    mode: "Offline",
    kategori: "teknologi",
    visibilitas: "publik",
    deskripsi:
      "Satu hari untuk mengubah keluhan kampus menjadi prototipe. Peserta dibagi ke tim lintas fakultas, didampingi mentor dari industri, lalu mempresentasikan hasilnya di depan juri.",
    agenda: [
      ["08.30", "Registrasi ulang di meja panitia Aula C"],
      ["09.00", "Pembukaan & pembagian tim"],
      ["09.30", "Sesi riset pengguna bersama mentor"],
      ["12.00", "Istirahat, salat, makan siang"],
      ["13.00", "Membuat prototipe"],
      ["14.30", "Presentasi & penjurian"],
    ],
  },
  {
    id: "latihan-gabungan-psm",
    judul: "Latihan Gabungan Paduan Suara",
    orgSlug: "swn",
    penyelenggara: "Swara Nusantara",
    tanggal: "2026-10-24",
    waktu: "13.00–16.00 WIB",
    lokasi: "Gedung Serbaguna",
    harga: 0,
    kuota: 92,
    terdaftar: 80,
    mode: "Offline",
    kategori: "seni",
    visibilitas: "internal",
    deskripsi: "Latihan gabungan khusus anggota Swara Nusantara menjelang konser akhir tahun.",
  },
  {
    id: "donor-darah",
    judul: "Donor Darah & Cek Kesehatan",
    orgSlug: "ksr",
    penyelenggara: "KSR PMI Unit",
    tanggal: "2026-10-29",
    waktu: "08.00–13.00 WIB",
    lokasi: "Lobi Rektorat",
    harga: 0,
    kuota: 180,
    terdaftar: 116,
    mode: "Offline",
    kategori: "sosial",
    visibilitas: "publik",
    deskripsi:
      "Donor darah bersama PMI kota, cek tekanan darah, gula darah, dan golongan darah gratis. Sarapan dulu sebelum datang.",
  },
  {
    id: "kelas-pajak-umkm",
    judul: "Kelas Pajak untuk UMKM Mahasiswa",
    orgSlug: "hmak",
    penyelenggara: "HMAK",
    tanggal: "2026-10-30",
    waktu: "15.30–17.00 WIB",
    lokasi: "Zoom Meeting",
    harga: 0,
    kuota: 300,
    terdaftar: 159,
    mode: "Online",
    kategori: "himpunan",
    visibilitas: "publik",
    deskripsi: "Mengenal NPWP, PPh final UMKM, dan cara mencatat omzet usaha kecil mahasiswa.",
  },
  {
    id: "bootcamp-robotika",
    judul: "Bootcamp Robotika Dasar",
    orgSlug: "nrt",
    penyelenggara: "Nusa Robotic Team",
    tanggal: "2026-11-01",
    waktu: "08.30–16.00 WIB",
    lokasi: "Lab Robotika, Gedung D",
    harga: 25000,
    kuota: 40,
    terdaftar: 34,
    mode: "Offline",
    kategori: "teknologi",
    visibilitas: "publik",
    deskripsi: "Merakit robot pengikut garis dari nol. Kit dipinjamkan, biaya untuk konsumsi dan sertifikat.",
  },
  {
    id: "turnamen-futsal",
    judul: "Turnamen Futsal Antar Fakultas",
    orgSlug: "fts",
    penyelenggara: "UKM Futsal",
    tanggal: "2026-11-03",
    waktu: "16.00 WIB",
    lokasi: "GOR Kampus",
    harga: 150000,
    hargaLabel: "Rp150.000/tim",
    kuota: 16,
    terdaftar: 13,
    mode: "Offline",
    kategori: "olahraga",
    visibilitas: "publik",
    deskripsi: "Sistem gugur, 16 tim. Pendaftaran per tim (maksimal 10 pemain).",
  },
  {
    id: "konser-pulang",
    judul: "Konser Akhir Tahun \"Pulang\"",
    orgSlug: "swn",
    penyelenggara: "Swara Nusantara",
    tanggal: "2026-11-07",
    waktu: "19.00 WIB",
    lokasi: "Gedung Serbaguna Kampus",
    harga: 35000,
    kuota: 400,
    terdaftar: 288,
    mode: "Offline",
    kategori: "seni",
    visibilitas: "publik",
    deskripsi: "Konser tahunan Swara Nusantara: lagu daerah, pop, dan karya komponis kampus.",
  },
];

export function cariAcara(id: string) {
  return ACARA.find((a) => a.id === id);
}

export function hargaLabel(a: Acara) {
  if (a.hargaLabel) return a.hargaLabel;
  return a.harga === 0 ? "Gratis" : "Rp" + new Intl.NumberFormat("id-ID").format(a.harga);
}
