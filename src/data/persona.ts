/** Persona demo untuk login simulasi (PROMPT §9). Tidak ada akun/kredensial sungguhan. */

export type IdPersona = "raka" | "nadia" | "aulia";

/** Peran dasar untuk matriks izin (§4). */
export type TingkatPeran = "anggota" | "staf" | "kepala-divisi" | "pengurus-inti";

export interface Keanggotaan {
  orgSlug: string;
  jabatan: string;
  tingkat: TingkatPeran;
  /** Jabatan inti spesifik (Ketua/Sekretaris/Bendahara) untuk izin khusus. */
  inti?: "ketua" | "wakil" | "sekretaris" | "bendahara";
  divisi?: string;
  /** Token warna chip peran (chart/seri-n). */
  warnaPeran: number;
}

export interface Persona {
  id: IdPersona;
  nama: string;
  namaDepan: string;
  inisial: string;
  nim: string;
  prodi: string;
  angkatan: number;
  email: string;
  deskripsi: string;
  keanggotaan: Keanggotaan[];
}

export const PERSONA: Record<IdPersona, Persona> = {
  raka: {
    id: "raka",
    nama: "Raka Aditya",
    namaDepan: "Raka",
    inisial: "RA",
    nim: "2310511087",
    prodi: "Teknik Informatika",
    angkatan: 2023,
    email: "raka.aditya@mhs.contoh.ac.id",
    deskripsi: "Staf Divisi Riset HMTI · anggota KSR",
    keanggotaan: [
      { orgSlug: "hmti", jabatan: "Staf Divisi Riset", tingkat: "staf", divisi: "Riset & Teknologi", warnaPeran: 6 },
      { orgSlug: "ksr", jabatan: "Anggota", tingkat: "anggota", warnaPeran: 7 },
    ],
  },
  nadia: {
    id: "nadia",
    nama: "Nadia Azzahra",
    namaDepan: "Nadia",
    inisial: "NA",
    nim: "2210511042",
    prodi: "Teknik Informatika",
    angkatan: 2022,
    email: "nadia.azzahra@mhs.contoh.ac.id",
    deskripsi: "Ketua HMTI · anggota Literasi Data",
    keanggotaan: [
      { orgSlug: "hmti", jabatan: "Ketua", tingkat: "pengurus-inti", inti: "ketua", warnaPeran: 1 },
      { orgSlug: "ksa", jabatan: "Anggota", tingkat: "anggota", warnaPeran: 7 },
    ],
  },
  aulia: {
    id: "aulia",
    nama: "Aulia Rahma",
    namaDepan: "Aulia",
    inisial: "AR",
    nim: "2610511023",
    prodi: "Teknik Informatika",
    angkatan: 2026,
    email: "aulia.rahma@mhs.contoh.ac.id",
    deskripsi: "Mahasiswa baru · belum punya organisasi",
    keanggotaan: [],
  },
};

export const DAFTAR_PERSONA = [PERSONA.raka, PERSONA.nadia, PERSONA.aulia];

export const PRODI = [
  "Teknik Informatika",
  "Sistem Informasi",
  "Teknik Elektro",
  "Teknik Sipil",
  "Akuntansi",
  "Manajemen",
  "Ilmu Komunikasi",
  "Psikologi",
  "Hukum",
];
