export interface Artikel {
  slug: string;
  judul: string;
  ringkasan: string;
  penulis: string;
  org: string;
  orgSlug?: string;
  tanggal: string; // ISO
  waktuBaca: string;
  kategori: "Prestasi" | "Kegiatan" | "Pengabdian" | "Panduan";
  dibaca: number;
  isi: Blok[];
}

export type Blok =
  | { t: "p"; isi: string }
  | { t: "h2"; isi: string }
  | { t: "kutipan"; isi: string; oleh?: string };

const isiUmum = (ringkasan: string, org: string): Blok[] => [
  { t: "p", isi: ringkasan },
  {
    t: "p",
    isi: `Kegiatan ini disiapkan ${org} sejak awal semester. Panitia membagi pekerjaan ke beberapa tim kecil supaya setiap orang tahu tanggung jawabnya, dari perizinan tempat sampai dokumentasi.`,
  },
  { t: "h2", isi: "Apa yang dipelajari" },
  {
    t: "p",
    isi: "Hal yang paling terasa adalah pentingnya mencatat. Semua keputusan rapat, pengeluaran, dan daftar hadir disimpan di satu tempat sehingga laporan pertanggungjawaban bisa disusun dalam hitungan hari, bukan minggu.",
  },
  {
    t: "kutipan",
    isi: "Yang membuat kami bertahan bukan anggaran besar, tetapi orang-orang yang mau datang lagi minggu depannya.",
    oleh: "Koordinator kegiatan",
  },
  {
    t: "p",
    isi: "Untuk semester berikutnya, panitia berencana membuka pendaftaran lebih awal dan mengajak lebih banyak organisasi lain berkolaborasi.",
  },
];

export const ARTIKEL: Artikel[] = [
  {
    slug: "hmti-juara-2-gemastik-2026",
    judul: "HMTI Raih Juara 2 Gemastik 2026 Kategori Pengembangan Aplikasi",
    ringkasan:
      "Tim beranggotakan tiga mahasiswa angkatan 2023 membawa pulang medali perak lewat aplikasi pencatat iuran untuk koperasi kampus.",
    penulis: "Dimas Prasetyo",
    org: "HMTI",
    orgSlug: "hmti",
    tanggal: "2026-10-18",
    waktuBaca: "5 menit baca",
    kategori: "Prestasi",
    dibaca: 1840,
    isi: [
      {
        t: "p",
        isi: "Tiga mahasiswa Teknik Informatika angkatan 2023 membawa pulang medali perak Gemastik 2026 kategori Pengembangan Aplikasi. Aplikasi mereka, Kasku, membantu koperasi kampus mencatat iuran anggota tanpa buku besar.",
      },
      {
        t: "p",
        isi: "Ide awalnya sederhana: bendahara koperasi menghabiskan dua hari setiap akhir bulan untuk mencocokkan bukti transfer dengan daftar anggota. Tim mewawancarai enam bendahara organisasi sebelum menulis satu baris kode.",
      },
      { t: "h2", isi: "Dari kelas mingguan ke panggung nasional" },
      {
        t: "p",
        isi: "Ketiganya bertemu di kelas pemrograman mingguan Divisi Riset & Teknologi HMTI. Selama empat bulan mereka berlatih setiap Kamis sore, menguji prototipe ke pengurus koperasi, dan memperbaiki alur berdasarkan masukan.",
      },
      {
        t: "kutipan",
        isi: "Juri paling banyak bertanya soal pengguna, bukan soal teknologi. Untung kami sudah bolak-balik ke koperasi.",
        oleh: "Ketua tim",
      },
      {
        t: "p",
        isi: "HMTI akan membuka seleksi tim Gemastik 2027 pada pertengahan November. Mahasiswa TI dari semua angkatan boleh mendaftar lewat agenda internal himpunan.",
      },
    ],
  },
  {
    slug: "catatan-dari-designlab",
    judul: "Catatan dari DesignLab: 214 Mahasiswa, 38 Prototipe",
    ringkasan:
      "Apa yang terjadi ketika mahasiswa dari 9 fakultas diberi satu hari untuk mengubah keluhan kampus menjadi prototipe.",
    penulis: "Nadia Azzahra",
    org: "HMTI",
    orgSlug: "hmti",
    tanggal: "2026-10-12",
    waktuBaca: "7 menit baca",
    kategori: "Kegiatan",
    dibaca: 2310,
    isi: [
      {
        t: "p",
        isi: "Pukul tujuh pagi, Aula Gedung C masih sepi. Dua jam kemudian, 214 mahasiswa dari sembilan fakultas duduk dalam 38 meja, masing-masing membawa satu keluhan tentang kampus.",
      },
      {
        t: "p",
        isi: "Keluhannya beragam: antrean fotokopi, jadwal bus kampus yang tidak pasti, sampai sulitnya mencari informasi pendaftaran UKM. Tugas mereka sama: dalam satu hari, ubah keluhan itu jadi prototipe yang bisa dicoba orang lain.",
      },
      { t: "h2", isi: "Riset dulu, desain kemudian" },
      {
        t: "p",
        isi: "Mentor meminta setiap tim mewawancarai minimal lima orang sebelum menggambar layar pertama. Banyak tim yang akhirnya mengganti ide setelah mendengar langsung dari pengguna.",
      },
      {
        t: "kutipan",
        isi: "Kami datang dengan ide aplikasi, pulang dengan ide papan pengumuman. Ternyata itu yang dibutuhkan.",
        oleh: "Peserta dari Fakultas Ekonomi & Bisnis",
      },
      {
        t: "p",
        isi: "Tiga prototipe terbaik akan didampingi Divisi Riset & Teknologi HMTI sampai siap diuji coba di lingkungan kampus semester depan.",
      },
    ],
  },
  {
    slug: "ksr-180-kantong-darah",
    judul: "KSR Kumpulkan 180 Kantong Darah dalam Sehari",
    ringkasan:
      "Antusiasme donor naik dua kali lipat dibanding semester lalu. Ini cara panitia mengatur antrean.",
    penulis: "Salsabila Putri",
    org: "KSR PMI Unit",
    orgSlug: "ksr",
    tanggal: "2026-10-09",
    waktuBaca: "4 menit baca",
    kategori: "Pengabdian",
    dibaca: 980,
    isi: isiUmum(
      "Antusiasme donor naik dua kali lipat dibanding semester lalu. Panitia memakai pendaftaran daring dengan slot waktu per 30 menit sehingga antrean di lobi tidak menumpuk.",
      "KSR PMI Unit",
    ),
  },
  {
    slug: "cara-menyusun-lpj",
    judul: "Cara Menyusun LPJ Kegiatan yang Rapi dan Cepat Disetujui",
    ringkasan:
      "Panduan Pusat Kemahasiswaan: struktur LPJ, lampiran wajib, dan kesalahan yang paling sering membuat LPJ dikembalikan.",
    penulis: "Pusat Kemahasiswaan",
    org: "Pusat Kemahasiswaan",
    tanggal: "2026-10-02",
    waktuBaca: "6 menit baca",
    kategori: "Panduan",
    dibaca: 3120,
    isi: isiUmum(
      "LPJ yang baik menjawab tiga pertanyaan: apa yang direncanakan, apa yang terjadi, dan ke mana uangnya. Lampirkan daftar hadir, bukti pengeluaran bernomor, dan dokumentasi berketerangan.",
      "Pusat Kemahasiswaan",
    ),
  },
  {
    slug: "mapanus-bersihkan-sampah",
    judul: "Mapanus Bersihkan 1,2 Ton Sampah di Jalur Pendakian",
    ringkasan: "Aksi bersih gunung bersama tiga kampus tetangga.",
    penulis: "Gilang Ramadan",
    org: "UKM Pecinta Alam",
    tanggal: "2026-09-28",
    waktuBaca: "3 menit baca",
    kategori: "Pengabdian",
    dibaca: 760,
    isi: isiUmum("Aksi bersih gunung bersama tiga kampus tetangga mengumpulkan 1,2 ton sampah dalam dua hari.", "UKM Pecinta Alam"),
  },
  {
    slug: "bazar-nusa-preneur-omzet",
    judul: "Bazar Nusa Preneur Catat Omzet Rp18 Juta",
    ringkasan: "24 tenant mahasiswa, dua hari, dan pelajaran soal stok.",
    penulis: "Kirana Larasati",
    org: "Nusa Preneur",
    orgSlug: "npr",
    tanggal: "2026-09-22",
    waktuBaca: "4 menit baca",
    kategori: "Kegiatan",
    dibaca: 640,
    isi: isiUmum("24 tenant mahasiswa berjualan selama dua hari dan mencatat omzet gabungan Rp18 juta.", "Nusa Preneur"),
  },
  {
    slug: "swara-nusantara-final-festival",
    judul: "Swara Nusantara Lolos Final Festival Paduan Suara Nasional",
    ringkasan: "Persiapan enam bulan untuk 12 menit di panggung Jakarta.",
    penulis: "Maria Gita",
    org: "Swara Nusantara",
    orgSlug: "swn",
    tanggal: "2026-09-19",
    waktuBaca: "5 menit baca",
    kategori: "Prestasi",
    dibaca: 1210,
    isi: isiUmum("Persiapan enam bulan untuk tampil 12 menit di final festival paduan suara nasional.", "Swara Nusantara"),
  },
  {
    slug: "nrt-juara-3-kri",
    judul: "Nusa Robotic Team Juara 3 KRI Wilayah 2026",
    ringkasan: "Robot pemadam api buatan angkatan 2024 lolos ke tingkat nasional.",
    penulis: "Hafiz Ananda",
    org: "Nusa Robotic Team",
    orgSlug: "nrt",
    tanggal: "2026-09-15",
    waktuBaca: "4 menit baca",
    kategori: "Prestasi",
    dibaca: 1470,
    isi: isiUmum("Robot pemadam api buatan angkatan 2024 meraih juara 3 wilayah dan lolos ke tingkat nasional.", "Nusa Robotic Team"),
  },
  {
    slug: "rohis-mentoring-maba",
    judul: "Rohis Al-Fikr Gelar Mentoring Mahasiswa Baru",
    ringkasan: "320 mahasiswa baru ikut kelompok mentoring pekanan.",
    penulis: "Fatimah Zahra",
    org: "Rohis Al-Fikr",
    orgSlug: "afk",
    tanggal: "2026-09-12",
    waktuBaca: "3 menit baca",
    kategori: "Kegiatan",
    dibaca: 530,
    isi: isiUmum("320 mahasiswa baru bergabung dalam kelompok mentoring pekanan Rohis Al-Fikr.", "Rohis Al-Fikr"),
  },
  {
    slug: "panduan-peminjaman-aula",
    judul: "Panduan Mengajukan Peminjaman Aula Lewat Mantra",
    ringkasan: "Langkah, dokumen yang perlu disiapkan, dan berapa lama prosesnya.",
    penulis: "Pusat Kemahasiswaan",
    org: "Pusat Kemahasiswaan",
    tanggal: "2026-09-08",
    waktuBaca: "4 menit baca",
    kategori: "Panduan",
    dibaca: 2050,
    isi: isiUmum("Peminjaman aula diajukan lewat organisasi, dilengkapi surat dan rundown kegiatan.", "Pusat Kemahasiswaan"),
  },
  {
    slug: "belajar-git-dari-nol",
    judul: "Belajar Git dari Nol: Catatan Kelas HMTI",
    ringkasan: "Commit, branch, dan pull request dijelaskan dengan contoh tugas kuliah.",
    penulis: "Raka Aditya",
    org: "HMTI · Divisi Riset",
    orgSlug: "hmti",
    tanggal: "2026-09-12",
    waktuBaca: "6 menit baca",
    kategori: "Panduan",
    dibaca: 640,
    isi: isiUmum("Commit, branch, dan pull request dijelaskan dengan contoh tugas kuliah kelompok.", "HMTI"),
  },
  {
    slug: "pengalaman-pertama-donor-darah",
    judul: "Pengalaman Pertama Donor Darah bersama KSR",
    ringkasan: "Takut jarum? Begini rasanya donor darah pertama kali.",
    penulis: "Raka Aditya",
    org: "Pribadi",
    tanggal: "2026-09-28",
    waktuBaca: "3 menit baca",
    kategori: "Kegiatan",
    dibaca: 412,
    isi: isiUmum("Takut jarum? Begini rasanya donor darah pertama kali di acara KSR PMI Unit.", "KSR PMI Unit"),
  },
];

export const KATEGORI_ARTIKEL = ["Prestasi", "Kegiatan", "Pengabdian", "Panduan"] as const;

export function cariArtikel(slug: string) {
  return ARTIKEL.find((a) => a.slug === slug);
}
