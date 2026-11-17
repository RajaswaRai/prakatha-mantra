/** Data organisasi demo (sumber: plugin Figma Mantra 30_components.js · ORGS). Universitas & tokoh fiktif. */

export type Kategori =
  | "seni"
  | "olahraga"
  | "akademik"
  | "keagamaan"
  | "sosial"
  | "teknologi"
  | "kewirausahaan"
  | "himpunan";

export const KATEGORI_NAMA: Record<Kategori, string> = {
  seni: "Seni & Budaya",
  olahraga: "Olahraga",
  akademik: "Penalaran",
  keagamaan: "Kerohanian",
  sosial: "Sosial",
  teknologi: "Teknologi",
  kewirausahaan: "Kewirausahaan",
  himpunan: "Himpunan",
};

export type Jenis = "HIMA" | "UKM" | "BEM";

export interface StatusPendaftaran {
  status: "dibuka" | "ditutup" | "audisi";
  label: string;
  /** Sisa hari sebelum tutup — dipakai penanda urgensi oranye. */
  sisaHari?: number;
}

export interface Divisi {
  nama: string;
  deskripsi: string;
  kepala: string;
  anggota: number;
  /** Peran yang otomatis diberikan ke anggota divisi. */
  peranOtomatis?: string;
}

export interface Pengurus {
  nama: string;
  jabatan: string;
  angkatan: string;
}

export interface Organisasi {
  slug: string;
  singkatan: string;
  nama: string;
  jenis: Jenis;
  kategori: Kategori;
  fakultas: string;
  berdiri: number;
  anggota: number;
  deskripsi: string;
  pendaftaran: StatusPendaftaran;
  logo: string;
  kabinet?: string;
  visi?: string;
  misi?: string[];
  divisi?: Divisi[];
  pengurus?: Pengurus[];
  kontak?: { instagram?: string; email?: string; sekretariat?: string };
}

const DIVISI_HMTI: Divisi[] = [
  {
    nama: "Riset & Teknologi",
    deskripsi: "Kelas pemrograman, tim lomba, dan proyek aplikasi kampus.",
    kepala: "Yusuf Hakim",
    anggota: 18,
    peranOtomatis: "Staf",
  },
  {
    nama: "Media & Komunikasi",
    deskripsi: "Konten Instagram, dokumentasi acara, dan artikel blog.",
    kepala: "Anisa Fitri",
    anggota: 14,
    peranOtomatis: "Staf",
  },
  {
    nama: "Pengabdian Masyarakat",
    deskripsi: "Pendampingan digital UMKM dan kelas coding untuk SMA.",
    kepala: "Reza Maulana",
    anggota: 12,
    peranOtomatis: "Staf",
  },
  {
    nama: "Inventaris & Logistik",
    deskripsi: "Peminjaman alat, perlengkapan acara, dan sekretariat.",
    kepala: "Bagas Saputra",
    anggota: 6,
    peranOtomatis: "Staf",
  },
];

export const ORGANISASI: Organisasi[] = [
  {
    slug: "hmti",
    singkatan: "HMTI",
    logo: "TI",
    nama: "Himpunan Mahasiswa Teknik Informatika",
    jenis: "HIMA",
    kategori: "himpunan",
    fakultas: "Fakultas Teknik",
    berdiri: 2008,
    anggota: 128,
    deskripsi:
      "Ruang kolaborasi mahasiswa Teknik Informatika lewat proyek, diskusi, dan pengabdian.",
    pendaftaran: { status: "dibuka", label: "Dibuka · tutup 3 hari lagi", sisaHari: 3 },
    kabinet: "Kabinet Langkah Baru 2026/2027",
    visi: "Menjadi rumah belajar dan berkarya mahasiswa Teknik Informatika yang berdampak bagi kampus dan masyarakat.",
    misi: [
      "Menyelenggarakan kelas dan mentoring teknologi setiap pekan.",
      "Mendampingi tim lomba hingga tingkat nasional.",
      "Membawa keterampilan digital ke UMKM dan sekolah sekitar kampus.",
      "Mengelola organisasi secara terbuka dan tertib administrasi.",
    ],
    divisi: DIVISI_HMTI,
    pengurus: [
      { nama: "Nadia Azzahra", jabatan: "Ketua", angkatan: "2022" },
      { nama: "Fajar Ramadhan", jabatan: "Wakil Ketua", angkatan: "2022" },
      { nama: "Dimas Prasetyo", jabatan: "Sekretaris", angkatan: "2023" },
      { nama: "Rina Oktaviani", jabatan: "Bendahara", angkatan: "2022" },
    ],
    kontak: {
      instagram: "@hmti.unusantara",
      email: "hmti@contoh.unusantara.ac.id",
      sekretariat: "Gedung C lt. 1, ruang C.108",
    },
  },
  {
    slug: "bem-u",
    singkatan: "BEM U",
    logo: "BEM",
    nama: "BEM Universitas Nusantara · Kabinet Sinergi Karya",
    jenis: "BEM",
    kategori: "sosial",
    fakultas: "Universitas",
    berdiri: 1999,
    anggota: 86,
    deskripsi:
      "Lembaga eksekutif mahasiswa tingkat universitas. Advokasi, kesejahteraan mahasiswa, dan pengabdian.",
    pendaftaran: { status: "ditutup", label: "Ditutup" },
    kabinet: "Kabinet Sinergi Karya",
  },
  {
    slug: "nrt",
    singkatan: "NRT",
    logo: "NRT",
    nama: "UKM Robotika · Nusa Robotic Team",
    jenis: "UKM",
    kategori: "teknologi",
    fakultas: "Universitas",
    berdiri: 2012,
    anggota: 64,
    deskripsi:
      "Riset dan kompetisi robotika: KRI, KRTI, dan bootcamp robotika dasar untuk mahasiswa baru.",
    pendaftaran: { status: "dibuka", label: "Dibuka · sampai 31 Okt", sisaHari: 9 },
  },
  {
    slug: "swn",
    singkatan: "SWN",
    logo: "SN",
    nama: "UKM Paduan Suara · Swara Nusantara",
    jenis: "UKM",
    kategori: "seni",
    fakultas: "Universitas",
    berdiri: 2004,
    anggota: 92,
    deskripsi: "Paduan suara kampus. Konser akhir tahun dan festival paduan suara nasional.",
    pendaftaran: { status: "audisi", label: "Audisi 2 Nov" },
  },
  {
    slug: "fts",
    singkatan: "FTS",
    logo: "FT",
    nama: "UKM Futsal Universitas Nusantara",
    jenis: "UKM",
    kategori: "olahraga",
    fakultas: "Universitas",
    berdiri: 2010,
    anggota: 57,
    deskripsi:
      "Latihan rutin Selasa & Jumat, turnamen antar fakultas, dan liga mahasiswa regional.",
    pendaftaran: { status: "dibuka", label: "Dibuka" },
  },
  {
    slug: "afk",
    singkatan: "AFK",
    logo: "AF",
    nama: "Rohis Al-Fikr",
    jenis: "UKM",
    kategori: "keagamaan",
    fakultas: "Universitas",
    berdiri: 2001,
    anggota: 143,
    deskripsi: "Kajian Jumat, mentoring, dan kegiatan sosial keagamaan mahasiswa muslim.",
    pendaftaran: { status: "dibuka", label: "Dibuka" },
  },
  {
    slug: "ksr",
    singkatan: "KSR",
    logo: "KSR",
    nama: "KSR PMI Unit Universitas Nusantara",
    jenis: "UKM",
    kategori: "sosial",
    fakultas: "Universitas",
    berdiri: 2006,
    anggota: 71,
    deskripsi: "Donor darah, pertolongan pertama, dan relawan tanggap bencana.",
    pendaftaran: { status: "dibuka", label: "Dibuka · tutup 10 hari lagi", sisaHari: 10 },
  },
  {
    slug: "npr",
    singkatan: "NPR",
    logo: "NP",
    nama: "UKM Kewirausahaan · Nusa Preneur",
    jenis: "UKM",
    kategori: "kewirausahaan",
    fakultas: "Universitas",
    berdiri: 2015,
    anggota: 48,
    deskripsi: "Inkubasi usaha mahasiswa, bazar kampus, dan kelas UMKM digital.",
    pendaftaran: { status: "ditutup", label: "Ditutup" },
  },
  {
    slug: "hmak",
    singkatan: "HMAK",
    logo: "AK",
    nama: "Himpunan Mahasiswa Akuntansi",
    jenis: "HIMA",
    kategori: "himpunan",
    fakultas: "Fakultas Ekonomi & Bisnis",
    berdiri: 2003,
    anggota: 112,
    deskripsi: "Kelas pajak, olimpiade akuntansi, dan kunjungan industri.",
    pendaftaran: { status: "dibuka", label: "Dibuka" },
  },
  {
    slug: "ksa",
    singkatan: "KSA",
    logo: "KSA",
    nama: "Kelompok Studi Akademik · Literasi Data",
    jenis: "UKM",
    kategori: "akademik",
    fakultas: "Universitas",
    berdiri: 2019,
    anggota: 39,
    deskripsi: "Kelompok belajar data science, lomba karya tulis ilmiah, dan PKM.",
    pendaftaran: { status: "dibuka", label: "Dibuka" },
  },
];

export const FAKULTAS = ["Universitas", "Fakultas Teknik", "Fakultas Ekonomi & Bisnis"];

export function cariOrganisasi(slug: string) {
  return ORGANISASI.find((o) => o.slug === slug);
}

/** Nama pendek untuk tampilan ringkas: "Nusa Robotic Team" dari "UKM Robotika · Nusa Robotic Team". */
export function namaPendek(o: Organisasi) {
  const bagian = o.nama.split(" · ");
  return bagian.length > 1 ? bagian[bagian.length - 1]! : o.singkatan;
}
