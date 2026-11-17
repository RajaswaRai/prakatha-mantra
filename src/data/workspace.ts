/** Data workspace organisasi (HMTI) — satu sumber untuk S08–S10e. Nama & nomor fiktif. */

export interface Anggota {
  id: string;
  nama: string;
  nim: string;
  angkatan: number;
  prodi: string;
  divisi: string; // "Pengurus inti" | nama divisi
  peran: string; // nama peran (lihat PERAN_BAWAAN)
  status: "aktif" | "nonaktif" | "alumni";
  iuran: "lunas" | "belum" | "sebagian" | "menunggu-verifikasi";
}

const INTI: Anggota[] = [
  { id: "a-nadia", nama: "Nadia Azzahra", nim: "2210511042", angkatan: 2022, prodi: "Teknik Informatika", divisi: "Pengurus inti", peran: "Ketua", status: "aktif", iuran: "lunas" },
  { id: "a-fajar", nama: "Fajar Ramadhan", nim: "2210511055", angkatan: 2022, prodi: "Teknik Informatika", divisi: "Pengurus inti", peran: "Wakil Ketua", status: "aktif", iuran: "lunas" },
  { id: "a-dimas", nama: "Dimas Prasetyo", nim: "2310511003", angkatan: 2023, prodi: "Teknik Informatika", divisi: "Pengurus inti", peran: "Sekretaris", status: "aktif", iuran: "menunggu-verifikasi" },
  { id: "a-rina", nama: "Rina Oktaviani", nim: "2210511077", angkatan: 2022, prodi: "Teknik Informatika", divisi: "Pengurus inti", peran: "Bendahara", status: "aktif", iuran: "lunas" },
  { id: "a-yusuf", nama: "Yusuf Hakim", nim: "2310511012", angkatan: 2023, prodi: "Teknik Informatika", divisi: "Riset & Teknologi", peran: "Kepala Divisi", status: "aktif", iuran: "lunas" },
  { id: "a-anisa", nama: "Anisa Fitri", nim: "2310511004", angkatan: 2023, prodi: "Teknik Informatika", divisi: "Media & Komunikasi", peran: "Kepala Divisi", status: "aktif", iuran: "lunas" },
  { id: "a-reza", nama: "Reza Maulana", nim: "2310511031", angkatan: 2023, prodi: "Teknik Informatika", divisi: "Pengabdian Masyarakat", peran: "Kepala Divisi", status: "aktif", iuran: "lunas" },
  { id: "a-bagas", nama: "Bagas Saputra", nim: "2310511055", angkatan: 2023, prodi: "Teknik Informatika", divisi: "Inventaris & Logistik", peran: "Kepala Divisi", status: "aktif", iuran: "sebagian" },
  { id: "a-raka", nama: "Raka Aditya", nim: "2310511087", angkatan: 2023, prodi: "Teknik Informatika", divisi: "Riset & Teknologi", peran: "Staf", status: "aktif", iuran: "belum" },
  { id: "a-sinta", nama: "Sinta Puspita", nim: "2410511031", angkatan: 2024, prodi: "Teknik Informatika", divisi: "Riset & Teknologi", peran: "Staf", status: "aktif", iuran: "menunggu-verifikasi" },
  { id: "a-bima", nama: "Bima Nugraha", nim: "2410511009", angkatan: 2024, prodi: "Teknik Informatika", divisi: "Riset & Teknologi", peran: "Staf", status: "aktif", iuran: "lunas" },
  { id: "a-salsa", nama: "Salsabila Putri", nim: "2410511021", angkatan: 2024, prodi: "Teknik Informatika", divisi: "Media & Komunikasi", peran: "Anggota", status: "aktif", iuran: "belum" },
  { id: "a-gilang", nama: "Gilang Wibowo", nim: "2110511020", angkatan: 2021, prodi: "Teknik Informatika", divisi: "Media & Komunikasi", peran: "Anggota", status: "alumni", iuran: "lunas" },
  { id: "a-hendra", nama: "Hendra Wijaya", nim: "2110511066", angkatan: 2021, prodi: "Teknik Informatika", divisi: "Pengabdian Masyarakat", peran: "Anggota", status: "nonaktif", iuran: "belum" },
];

const NAMA_DEPAN = ["Adi", "Bunga", "Cahya", "Dewi", "Eko", "Farah", "Galih", "Hana", "Indra", "Jihan", "Kevin", "Laras", "Mira", "Naufal", "Oki", "Putri", "Rizky", "Sari", "Tegar", "Umi", "Vino", "Wulan", "Yoga", "Zahra"];
const NAMA_BELAKANG = ["Pratama", "Lestari", "Hidayat", "Kurniawan", "Anggraini", "Saputra", "Wijayanti", "Firmansyah", "Rahmawati", "Santoso", "Permata", "Nugroho"];
const DIVISI_NAMA = ["Riset & Teknologi", "Media & Komunikasi", "Pengabdian Masyarakat", "Inventaris & Logistik"];

/** 128 anggota aktif + 2 non-aktif/alumni dari daftar inti. Dibangkitkan deterministik. */
function bangkitkanAnggota(): Anggota[] {
  const hasil = [...INTI];
  let i = 0;
  while (hasil.filter((a) => a.status === "aktif").length < 128) {
    const nd = NAMA_DEPAN[i % NAMA_DEPAN.length]!;
    const nb = NAMA_BELAKANG[(i * 5) % NAMA_BELAKANG.length]!;
    const angkatan = 2022 + (i % 5);
    const div = DIVISI_NAMA[i % DIVISI_NAMA.length]!;
    const urut = String(100 + i).padStart(3, "0");
    hasil.push({
      id: "a-g" + i,
      nama: `${nd} ${nb}`,
      nim: `${String(angkatan).slice(2)}10511${urut}`,
      angkatan,
      prodi: "Teknik Informatika",
      divisi: div,
      peran: i % 3 === 0 ? "Staf" : "Anggota",
      status: "aktif",
      iuran: (["lunas", "lunas", "belum", "sebagian", "lunas"] as const)[i % 5]!,
    });
    i++;
  }
  return hasil;
}

export const ANGGOTA_HMTI = bangkitkanAnggota();

export interface Pendaftar {
  id: string;
  nama: string;
  nim: string;
  prodi: string;
  angkatan: number;
  divisi: string;
  alasan: string;
  diajukan: string; // ISO
  status: "menunggu" | "wawancara" | "diterima" | "ditolak";
  /** Pendaftar yang berasal dari persona (Aulia) */
  persona?: "aulia";
}

/** Pendaftar HMTI selain Aulia. Aulia masuk daftar ini hanya setelah mengajukan (S07b) — §8.4. */
export const PENDAFTAR_DASAR: Pendaftar[] = [
  { id: "p-bagus", nama: "Bagus Setiawan", nim: "2510511044", prodi: "Teknik Informatika", angkatan: 2025, divisi: "Media & Komunikasi", alasan: "Suka desain grafis dan ingin mengelola Instagram HMTI.", diajukan: "2026-10-20", status: "menunggu" },
  { id: "p-citra", nama: "Citra Lestari", nim: "2610511008", prodi: "Teknik Informatika", angkatan: 2026, divisi: "Pengabdian Masyarakat", alasan: "Pernah jadi relawan literasi digital di desa.", diajukan: "2026-10-18", status: "menunggu" },
  { id: "p-dewi", nama: "Dewi Anggraini", nim: "2610511051", prodi: "Teknik Informatika", angkatan: 2026, divisi: "Riset & Teknologi", alasan: "Ingin ikut kelas pemrograman mingguan dan tim lomba.", diajukan: "2026-10-19", status: "wawancara" },
  { id: "p-hendra", nama: "Hendra Kusuma", nim: "2510511072", prodi: "Teknik Informatika", angkatan: 2025, divisi: "Inventaris & Logistik", alasan: "Terbiasa mengurus perlengkapan acara di SMA.", diajukan: "2026-10-18", status: "menunggu" },
  { id: "p-intan", nama: "Intan Maharani", nim: "2610511037", prodi: "Teknik Informatika", angkatan: 2026, divisi: "Media & Komunikasi", alasan: "Ingin belajar menulis artikel dan dokumentasi.", diajukan: "2026-10-21", status: "menunggu" },
  { id: "p-joko", nama: "Joko Susilo", nim: "2510511019", prodi: "Teknik Informatika", angkatan: 2025, divisi: "Riset & Teknologi", alasan: "Sedang membuat aplikasi absensi untuk kelas.", diajukan: "2026-10-17", status: "menunggu" },
];

export interface Pengumuman {
  id: string;
  judul: string;
  isi: string;
  penulis: string;
  peranPenulis: string;
  warnaPeran: number;
  untuk: string; // "Semua anggota" | nama divisi
  waktu: string; // relatif
  tanggal: string; // ISO
  lampiran?: string;
  dibaca: number;
  penerima: number;
  dariInti: boolean;
  /** Waktu kirim terjadwal (ISO lokal) — belum terkirim ke anggota. */
  jadwal?: string;
  pengingatWa?: boolean;
}

export const PENGUMUMAN_HMTI: Pengumuman[] = [
  { id: "pg-1", judul: "Pembagian tim DesignLab sudah keluar", isi: "Pembagian tim DesignLab sudah keluar. Raka, Bima, dan Sinta bertugas di meja registrasi mulai 07.30. Cek lampiran untuk denah Aula C.", penulis: "Nadia Azzahra", peranPenulis: "Ketua", warnaPeran: 1, untuk: "Semua anggota", waktu: "2 jam lalu", tanggal: "2026-10-22", lampiran: "Pembagian_tim_DesignLab_2026.pdf", dibaca: 96, penerima: 128, dariInti: true },
  { id: "pg-2", judul: "Rapat divisi hari ini 15.30", isi: "Rapat divisi hari ini 15.30 di C.108. Bawa progres prototipe aplikasi antrean perpustakaan.", penulis: "Yusuf Hakim", peranPenulis: "Kepala Divisi", warnaPeran: 5, untuk: "Riset & Teknologi", waktu: "Kemarin", tanggal: "2026-10-21", dibaca: 15, penerima: 18, dariInti: false },
  { id: "pg-3", judul: "Iuran Oktober dibuka", isi: "Iuran Oktober dibuka. Pembayaran sebagian boleh, sisanya sebelum 30 November. Transfer ke BNI (lihat tab Iuran saya) atau QRIS di sekretariat.", penulis: "Rina Oktaviani", peranPenulis: "Bendahara", warnaPeran: 4, untuk: "Semua anggota", waktu: "3 hari lalu", tanggal: "2026-10-19", dibaca: 110, penerima: 128, dariInti: true },
  { id: "pg-4", judul: "Notulen Rapat Kerja 2026", isi: "Notulen Rapat Kerja 2026 sudah diunggah di tab Dokumen.", penulis: "Dimas Prasetyo", peranPenulis: "Sekretaris", warnaPeran: 3, untuk: "Semua anggota", waktu: "12 Okt", tanggal: "2026-10-12", lampiran: "Notulen_Raker_2026.pdf", dibaca: 121, penerima: 128, dariInti: true },
];

export interface AgendaInternal {
  id: string;
  judul: string;
  tanggal: string;
  waktu: string;
  lokasi: string;
  untuk: string; // "Semua anggota" | divisi
  dibuat: string;
  status: "terbit" | "draf";
  jenis: "internal" | "publik";
  peserta: string;
  tugasPanitia?: string;
  /** Persona yang mendapat tugas panitia ini. */
  petugas?: ("raka" | "nadia" | "aulia")[];
  acaraId?: string;
}

export const AGENDA_HMTI: AgendaInternal[] = [
  { id: "ag-1", judul: "Rapat Divisi Riset", tanggal: "2026-10-22", waktu: "15.30–17.00 WIB", lokasi: "Ruang C.108", untuk: "Riset & Teknologi", dibuat: "Yusuf Hakim", status: "terbit", jenis: "internal", peserta: "14 / 18 hadir" },
  { id: "ag-2", judul: "DesignLab 2026: Ide Jadi Karya", tanggal: "2026-10-24", waktu: "07.30 WIB (panitia)", lokasi: "Aula Gedung C", untuk: "Semua anggota", dibuat: "Nadia Azzahra", status: "terbit", jenis: "publik", peserta: "232 / 250", tugasPanitia: "Meja registrasi · 07.30–10.00 WIB · bersama Bima & Sinta. Cocokkan nama/NIM peserta dengan daftar di tablet panitia.", petugas: ["raka"], acaraId: "designlab-2026" },
  { id: "ag-3", judul: "Kelas Pajak (kolaborasi HMAK)", tanggal: "2026-10-30", waktu: "15.30 WIB", lokasi: "Zoom", untuk: "Semua anggota", dibuat: "Fajar Ramadhan", status: "terbit", jenis: "publik", peserta: "159 / 300", acaraId: "kelas-pajak-umkm" },
  { id: "ag-4", judul: "Kelas Git lanjutan", tanggal: "2026-11-05", waktu: "16.00 WIB", lokasi: "Lab Komputer 2", untuk: "Semua anggota", dibuat: "Yusuf Hakim", status: "terbit", jenis: "internal", peserta: "22 akan hadir" },
  { id: "ag-5", judul: "Seleksi tim Gemastik 2027", tanggal: "2026-11-14", waktu: "09.00 WIB", lokasi: "C.108", untuk: "Riset & Teknologi", dibuat: "Yusuf Hakim", status: "draf", jenis: "internal", peserta: "—" },
];

export const RIWAYAT_HADIR = [
  { tanggal: "2026-10-10", judul: "Kelas Git & GitHub", status: "hadir" as const },
  { tanggal: "2026-09-20", judul: "Malam Keakraban Angkatan 2025", status: "tidak-hadir" as const },
  { tanggal: "2026-09-02", judul: "Rapat Kerja Kepengurusan", status: "hadir" as const },
];

export interface TagihanIuran {
  id: string;
  bulan: string; // "2026-10"
  nominal: number;
  dibayar: number;
  status: "lunas" | "belum" | "sebagian" | "menunggu-verifikasi" | "ditolak";
  jatuhTempo: string;
}

/** Riwayat iuran HMTI milik Raka. */
export const IURAN_RAKA: TagihanIuran[] = [
  { id: "iu-2026-10", bulan: "2026-10", nominal: 25000, dibayar: 0, status: "belum", jatuhTempo: "2026-10-31" },
  { id: "iu-2026-09", bulan: "2026-09", nominal: 25000, dibayar: 12500, status: "sebagian", jatuhTempo: "2026-09-30" },
];

export const REKENING = {
  bank: "BNI",
  nomor: "0123 4567 89 (contoh)",
  atasNama: "HMTI Univ. Nusantara",
  verifikasi: "Bendahara · 1–2 hari kerja",
};

export interface Dokumen {
  id: string;
  nama: string;
  ukuran: string;
  folder: string;
  diperbarui: string;
  akses: "privat" | "internal" | "publik";
  nomorSurat?: string;
}

export const FOLDER_DOKUMEN = ["AD/ART & aturan", "Notulen", "Panduan", "Templat", "Surat keluar"];

export const DOKUMEN_HMTI: Dokumen[] = [
  { id: "d-1", nama: "AD-ART HMTI 2026.pdf", ukuran: "1,1 MB", folder: "AD/ART & aturan", diperbarui: "2026-09-02", akses: "internal" },
  { id: "d-2", nama: "Notulen Raker 2026.pdf", ukuran: "640 KB", folder: "Notulen", diperbarui: "2026-09-02", akses: "internal" },
  { id: "d-3", nama: "Panduan tim Gemastik 2026.pdf", ukuran: "2,3 MB", folder: "Panduan", diperbarui: "2026-10-14", akses: "internal" },
  { id: "d-4", nama: "Templat LPJ kegiatan.docx", ukuran: "88 KB", folder: "Templat", diperbarui: "2026-09-01", akses: "publik" },
  { id: "d-5", nama: "Pedoman penggunaan sekretariat.pdf", ukuran: "320 KB", folder: "AD/ART & aturan", diperbarui: "2026-09-05", akses: "publik" },
  { id: "d-6", nama: "Notulen rapat pengurus 15 Okt.pdf", ukuran: "210 KB", folder: "Notulen", diperbarui: "2026-10-15", akses: "privat" },
  { id: "d-7", nama: "Surat peminjaman Aula C.pdf", ukuran: "210 KB", folder: "Surat keluar", diperbarui: "2026-10-09", akses: "privat", nomorSurat: "012/HMTI/X/2026" },
  { id: "d-8", nama: "Surat undangan mentor DesignLab.pdf", ukuran: "180 KB", folder: "Surat keluar", diperbarui: "2026-10-05", akses: "privat", nomorSurat: "011/HMTI/X/2026" },
];

export interface Transaksi {
  id: string;
  tanggal: string;
  keterangan: string;
  kategori: string;
  jenis: "pemasukan" | "pengeluaran";
  nominal: number;
  dicatat: string;
  dibatalkan?: boolean;
}

export const TRANSAKSI_HMTI: Transaksi[] = [
  { id: "t-1", tanggal: "2026-10-21", keterangan: "Konsumsi rapat kerja divisi", kategori: "Konsumsi", jenis: "pengeluaran", nominal: 450000, dicatat: "Rina Oktaviani" },
  { id: "t-2", tanggal: "2026-10-20", keterangan: "Iuran Oktober (12 anggota)", kategori: "Iuran", jenis: "pemasukan", nominal: 300000, dicatat: "Rina Oktaviani" },
  { id: "t-3", tanggal: "2026-10-18", keterangan: "Sewa proyektor DesignLab", kategori: "Perlengkapan", jenis: "pengeluaran", nominal: 350000, dicatat: "Rina Oktaviani" },
  { id: "t-4", tanggal: "2026-10-15", keterangan: "Sponsor DesignLab (kampus)", kategori: "Sponsor", jenis: "pemasukan", nominal: 2000000, dicatat: "Rina Oktaviani" },
  { id: "t-5", tanggal: "2026-10-10", keterangan: "Cetak banner DesignLab", kategori: "Perlengkapan", jenis: "pengeluaran", nominal: 275000, dicatat: "Rina Oktaviani" },
];

export const SALDO_AWAL_OKT = 11255000; // saldo 1 Okt sebelum transaksi di atas → 12.480.000 per 22 Okt

export interface BuktiBayar {
  id: string;
  anggota: string;
  info: string;
  tagihan: string;
  nominal: number;
  dikirim: string;
  status: "menunggu" | "disetujui" | "ditolak";
  persona?: "raka";
}

export const BUKTI_DASAR: BuktiBayar[] = [
  { id: "b-sinta", anggota: "Sinta Puspita", info: "Staf · Divisi Riset", tagihan: "Iuran Oktober", nominal: 25000, dikirim: "2026-10-21", status: "menunggu" },
  { id: "b-bagas", anggota: "Bagas Saputra", info: "Kepala Divisi", tagihan: "Iuran Sep (sisa)", nominal: 12500, dikirim: "2026-10-20", status: "menunggu" },
  { id: "b-dimas", anggota: "Dimas Prasetyo", info: "Sekretaris", tagihan: "Iuran Oktober", nominal: 25000, dikirim: "2026-10-20", status: "menunggu" },
];

/* ---------- Peran & izin (S10, ala Discord) ---------- */

export interface DefinisiIzin {
  id: string;
  grup: string;
  judul: string;
  ket: string;
}

export const DEFINISI_IZIN: DefinisiIzin[] = [
  { id: "lihat", grup: "Umum", judul: "Lihat pengumuman & agenda", ket: "Semua anggota otomatis punya izin ini" },
  { id: "pengumuman", grup: "Umum", judul: "Kirim pengumuman", ket: "Ke semua anggota atau ke divisi tertentu" },
  { id: "pendaftar", grup: "Anggota", judul: "Terima atau tolak pendaftar", ket: "Meninjau pengajuan bergabung" },
  { id: "atur-peran-anggota", grup: "Anggota", judul: "Atur peran anggota", ket: "Hanya untuk peran di bawah perannya sendiri" },
  { id: "kas", grup: "Keuangan", judul: "Catat transaksi kas", ket: "Pemasukan dan pengeluaran organisasi" },
  { id: "verifikasi-iuran", grup: "Keuangan", judul: "Verifikasi bukti bayar iuran", ket: "Menandai lunas atau menolak bukti" },
  { id: "laporan", grup: "Keuangan", judul: "Lihat & unduh laporan keuangan", ket: "Buku kas, rekap iuran, laporan bulanan" },
  { id: "acara", grup: "Acara & konten", judul: "Buat dan ubah acara", ket: "Termasuk kuota dan daftar hadir" },
  { id: "artikel-org", grup: "Acara & konten", judul: "Tulis artikel atas nama HMTI", ket: "Ditinjau Ketua sebelum terbit di Blog kampus & web HMTI" },
  { id: "dokumen", grup: "Acara & konten", judul: "Unggah & atur akses dokumen", ket: "Termasuk folder Surat keluar (privat)" },
  { id: "pengaturan", grup: "Pengaturan", judul: "Kelola peran, divisi & profil publik", ket: "Bawaan: hanya Ketua" },
];

export interface Peran {
  id: string;
  nama: string;
  warna: number; // chart/seri-n; 0 = netral
  izin: string[];
  anggota: number;
  terkunci?: boolean;
}

export const PERAN_BAWAAN: Peran[] = [
  { id: "ketua", nama: "Ketua", warna: 1, anggota: 1, terkunci: true, izin: DEFINISI_IZIN.map((i) => i.id) },
  { id: "wakil", nama: "Wakil Ketua", warna: 2, anggota: 1, izin: ["lihat", "pengumuman", "acara", "artikel-org", "laporan", "dokumen"] },
  { id: "sekretaris", nama: "Sekretaris", warna: 3, anggota: 1, izin: ["lihat", "pengumuman", "pendaftar", "acara", "artikel-org", "dokumen"] },
  { id: "bendahara", nama: "Bendahara", warna: 4, anggota: 1, izin: ["lihat", "pengumuman", "kas", "verifikasi-iuran", "laporan"] },
  { id: "kepala-divisi", nama: "Kepala Divisi", warna: 5, anggota: 4, izin: ["lihat", "pengumuman", "acara"] },
  { id: "staf", nama: "Staf", warna: 6, anggota: 38, izin: ["lihat"] },
  { id: "anggota", nama: "Anggota", warna: 0, anggota: 82, izin: ["lihat"], terkunci: true },
];

/* ---------- Form pendaftaran (S10d) ---------- */

export type JenisPertanyaan = "singkat" | "paragraf" | "pilihan" | "centang" | "unggah" | "bagian";

export interface Pertanyaan {
  id: string;
  judul: string;
  jenis: JenisPertanyaan;
  wajib: boolean;
  opsi?: string[];
  bantuan?: string;
  /** opsi mengikuti daftar divisi */
  sinkronDivisi?: boolean;
}

export interface FormPendaftaran {
  judul: string;
  deskripsi: string;
  dibuka: boolean;
  periodeMulai: string;
  periodeSelesai: string;
  kuota: number;
  tahap: "langsung" | "tinjau" | "tinjau-wawancara";
  notifKetua: boolean;
  emailKonfirmasi: boolean;
  pengingatWa: boolean;
  pertanyaan: Pertanyaan[];
  versi: string;
}

export const FORM_BAWAAN: FormPendaftaran = {
  judul: "Pendaftaran Anggota HMTI 2026/2027",
  deskripsi:
    "Isi formulir ini untuk bergabung. Pengurus meninjau dalam 3–5 hari, lalu mengundang wawancara singkat lewat Mantra.",
  dibuka: true,
  periodeMulai: "2026-09-01",
  periodeSelesai: "2026-10-25",
  kuota: 60,
  tahap: "tinjau-wawancara",
  notifKetua: true,
  emailKonfirmasi: true,
  pengingatWa: true,
  versi: "12 Sep 2026",
  pertanyaan: [
    { id: "q-divisi", judul: "Divisi pilihan", jenis: "pilihan", wajib: true, sinkronDivisi: true, opsi: ["Riset & Teknologi", "Media & Komunikasi", "Pengabdian Masyarakat", "Inventaris & Logistik"], bantuan: "Opsi mengikuti Pengaturan · Divisi" },
    { id: "q-alasan", judul: "Kenapa ingin bergabung?", jenis: "paragraf", wajib: true, bantuan: "Maks. 500 karakter" },
    { id: "q-portofolio", judul: "Tautan portofolio", jenis: "singkat", wajib: false, bantuan: "GitHub, Behance, atau Google Drive" },
    { id: "q-iuran", judul: "Persetujuan iuran", jenis: "centang", wajib: true, opsi: ["Saya bersedia membayar iuran anggota Rp25.000/bulan"], bantuan: "Nominal ikut Pengaturan · Iuran secara otomatis" },
  ],
};

/** Data akun yang terkunci & otomatis di formulir (tidak perlu ditanyakan). */
export const DATA_AKUN_OTOMATIS = ["Nama lengkap", "NIM", "Program studi", "Angkatan", "Email kampus", "No. WhatsApp"];

/* ---------- Pengaturan iuran (S10e) ---------- */

export interface PengaturanIuran {
  nominal: number;
  periode: "bulanan" | "semester";
  mulai: string; // "2026-09"
  jatuhTempo: "akhir-bulan" | "tanggal-10" | "tanggal-25";
  bolehSebagian: boolean;
  gratisBulanPertama: boolean;
  caraBayar: { transfer: boolean; qris: boolean; tunai: boolean };
  pengingatEmail: boolean;
  pengingatWa: boolean;
  lapor7Hari: boolean;
  keringanan: { id: string; nama: string; ket: string; jenis: "50" | "bebas" }[];
}

export const IURAN_BAWAAN: PengaturanIuran = {
  nominal: 25000,
  periode: "bulanan",
  mulai: "2026-09",
  jatuhTempo: "akhir-bulan",
  bolehSebagian: true,
  gratisBulanPertama: true,
  caraBayar: { transfer: true, qris: true, tunai: true },
  pengingatEmail: true,
  pengingatWa: true,
  lapor7Hari: true,
  keringanan: [
    { id: "k-1", nama: "Hendra Wijaya", ket: "Staf · cuti akademik", jenis: "bebas" },
    { id: "k-2", nama: "Salsabila Putri", ket: "Keringanan 50% · Rp12.500", jenis: "50" },
  ],
};

/* ---------- Profil publik (S10c) ---------- */

export interface BagianProfil {
  id: string;
  nama: string;
  tampil: boolean;
}

export interface ProfilPublik {
  judul: string;
  subjudul: string;
  tombol: string;
  aksen: "himpunan" | "teknologi" | "sosial" | "seni" | "kewirausahaan";
  bagian: BagianProfil[];
  terbit: boolean;
  diterbitkan: string;
}

export const PROFIL_BAWAAN: ProfilPublik = {
  judul: "Belajar, berkarya, dan berdampak bersama HMTI.",
  subjudul: "Kelas mingguan, pengabdian, dan lomba.",
  tombol: "Ajukan bergabung",
  aksen: "himpunan",
  terbit: true,
  diterbitkan: "12 Sep 2026",
  bagian: [
    { id: "tentang", nama: "Tentang & visi-misi", tampil: true },
    { id: "pengurus", nama: "Pengurus", tampil: true },
    { id: "divisi", nama: "Divisi", tampil: true },
    { id: "acara", nama: "Acara", tampil: true },
    { id: "artikel", nama: "Artikel", tampil: true },
    { id: "kontak", nama: "Kontak & pendaftaran", tampil: true },
    { id: "galeri", nama: "Galeri foto", tampil: false },
  ],
};
