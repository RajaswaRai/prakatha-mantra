import type { IdPersona } from "./persona";

export interface Notifikasi {
  id: string;
  judul: string;
  isi: string;
  waktu: string;
  ikon: "megaphone" | "calendar" | "receipt" | "user-plus" | "newspaper" | "check";
  href: string;
  dibaca: boolean;
}

export const NOTIF_DASAR: Record<IdPersona, Notifikasi[]> = {
  raka: [
    { id: "n-r1", judul: "Pengumuman baru dari HMTI", isi: "Nadia Azzahra: Pembagian tim DesignLab sudah keluar.", waktu: "2 jam lalu", ikon: "megaphone", href: "/dashboard/organization/hmti/menu/announcements", dibaca: false },
    { id: "n-r2", judul: "Pengingat H-2: DesignLab 2026", isi: "Sabtu, 24 Okt · 07.30 WIB · kamu bertugas di meja registrasi.", waktu: "5 jam lalu", ikon: "calendar", href: "/dashboard/events/designlab-2026", dibaca: false },
    { id: "n-r3", judul: "Tagihan iuran Oktober", isi: "Rp25.000 · jatuh tempo Sabtu, 31 Okt 2026.", waktu: "3 hari lalu", ikon: "receipt", href: "/dashboard/organization/hmti/menu/dues", dibaca: false },
    { id: "n-r4", judul: "Artikelmu terbit", isi: "\"Belajar Git dari Nol\" sudah tayang di Blog kampus.", waktu: "12 Sep", ikon: "newspaper", href: "/dashboard/blog", dibaca: true },
  ],
  nadia: [
    { id: "n-n1", judul: "6 pendaftar baru perlu ditinjau", isi: "5 menunggu keputusan · 1 dijadwalkan wawancara. Divisi Riset & Teknologi paling diminati.", waktu: "1 jam lalu", ikon: "user-plus", href: "/dashboard/organization/hmti/menu/members", dibaca: false },
    { id: "n-n2", judul: "3 bukti iuran menunggu verifikasi", isi: "Dikelola Bendahara (Rina Oktaviani).", waktu: "Kemarin", ikon: "receipt", href: "/dashboard/organization/hmti/menu/finance", dibaca: false },
    { id: "n-n3", judul: "Artikel menunggu tinjauanmu", isi: "Raka Aditya: \"Membuat Aplikasi Antrean Perpustakaan dalam 4 Minggu\".", waktu: "2 hari lalu", ikon: "newspaper", href: "/dashboard/blog", dibaca: true },
  ],
  aulia: [
    { id: "n-a1", judul: "Selamat datang di Mantra", isi: "Pilih minatmu supaya kami bisa menyarankan organisasi.", waktu: "Baru saja", ikon: "check", href: "/dashboard", dibaca: false },
    { id: "n-a2", judul: "HMTI membuka pendaftaran", isi: "Tutup 3 hari lagi · 4 divisi menerima anggota baru.", waktu: "Kemarin", ikon: "user-plus", href: "/dashboard/organization/hmti", dibaca: false },
  ],
};

export interface TulisanBlog {
  id: string;
  judul: string;
  kategori: string;
  terbitSebagai: string; // "Pribadi" | "HMTI · Divisi Riset"
  status: "draft" | "review" | "terbit";
  meta: string;
  dibaca: number | null;
  ringkasan: string;
  isi: string;
  tag: string[];
  slugTerbit?: string;
  diubah: string;
}

export const BLOG_RAKA: TulisanBlog[] = [
  { id: "tl-1", judul: "Tips Lolos Seleksi Asisten Lab", kategori: "Panduan", terbitSebagai: "Pribadi", status: "draft", meta: "diubah 2 jam lalu", dibaca: null, ringkasan: "Persiapan tes tulis, wawancara, dan micro-teaching untuk calon asisten lab.", isi: "<p>Seleksi asisten lab biasanya terdiri dari tiga tahap: tes tulis, wawancara, dan <b>micro-teaching</b>.</p><p>Mulai dari mengulang materi praktikum semester lalu…</p>", tag: ["asisten lab", "kuliah"], diubah: "2026-10-22" },
  { id: "tl-2", judul: "Membuat Aplikasi Antrean Perpustakaan dalam 4 Minggu", kategori: "Kegiatan", terbitSebagai: "HMTI · Divisi Riset", status: "review", meta: "dikirim 20 Okt 2026", dibaca: null, ringkasan: "Catatan proyek Divisi Riset: dari wawancara pustakawan sampai uji coba.", isi: "<p>Empat minggu, lima orang, satu masalah: antrean pinjam buku saat UTS.</p>", tag: ["proyek", "HMTI"], diubah: "2026-10-20" },
  { id: "tl-3", judul: "Pengalaman Pertama Donor Darah bersama KSR", kategori: "Kegiatan", terbitSebagai: "Pribadi", status: "terbit", meta: "terbit 28 Sep 2026", dibaca: 412, ringkasan: "Takut jarum? Begini rasanya donor darah pertama kali.", isi: "", tag: ["KSR"], slugTerbit: "pengalaman-pertama-donor-darah", diubah: "2026-09-28" },
  { id: "tl-4", judul: "Belajar Git dari Nol: Catatan Kelas HMTI", kategori: "Panduan", terbitSebagai: "HMTI · Divisi Riset", status: "terbit", meta: "terbit 12 Sep 2026", dibaca: 640, ringkasan: "Commit, branch, dan pull request dijelaskan dengan contoh tugas kuliah.", isi: "", tag: ["git", "kelas"], slugTerbit: "belajar-git-dari-nol", diubah: "2026-09-12" },
];

export const KOMENTAR_TERBARU = [
  { nama: "Sinta Puspita", isi: "Bagian branch paling membantu, makasih kak!", artikel: "Belajar Git dari Nol", waktu: "1 jam lalu" },
  { nama: "Bima Nugraha", isi: "Boleh tambahkan contoh resolve conflict?", artikel: "Belajar Git dari Nol", waktu: "Kemarin" },
  { nama: "Hana Lestari", isi: "Jadi berani donor juga semester ini.", artikel: "Pengalaman Pertama Donor Darah", waktu: "3 hari lalu" },
];

export const MINAT = ["Teknologi", "Seni & Budaya", "Olahraga", "Penalaran", "Sosial", "Kerohanian", "Kewirausahaan", "Menulis", "Fotografi", "Lingkungan"];
