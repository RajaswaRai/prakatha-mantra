# Catatan desain — Front-end Mantra

Catatan perbedaan yang **disengaja** antara implementasi dan Figma/PROMPT, beserta alasannya (PROMPT §12.7).
Hari skenario: Kamis, 22 Oktober 2026. Persona: Raka (Staf Divisi Riset HMTI + KSR), Nadia (Ketua HMTI + KSA), Aulia (mahasiswa baru, pendaftar HMTI setelah mengajukan).

## 1. Rute

Rute lama dipertahankan. Rute yang belum ada dibuat dengan gaya penamaan rute lama (bahasa Inggris pada path, isi UI tetap Bahasa Indonesia).

| Layar | Rute |
|---|---|
| P01 Beranda tamu | `/` |
| P02 Organisasi · P03 Web organisasi | `/organization` · `/organization/[slug]` |
| P04 Blog · P05 Artikel | `/blog` · `/blog/[slug]` |
| Masuk · Daftar · Lengkapi data | `/login` · `/register` · `/create-account` |
| S01 Beranda mahasiswa | `/dashboard` |
| S04 Organisasi · S07 Detail organisasi | `/dashboard/organization` · `/dashboard/organization/[slug]` |
| S11 Ajukan organisasi | `/dashboard/create-organization` |
| S12 Acara · detail | `/dashboard/events` · `/dashboard/events/[id]` |
| S14 Blog saya · S14b Tulis | `/dashboard/blog` · `/dashboard/blog/write` |
| Notifikasi | `/dashboard/notifications` |
| S08/S09 Workspace organisasi | `/dashboard/organization/[slug]/menu` (+ `announcements`, `agenda`, `members`, `dues`, `finance`, `documents`) |
| S10–S10e Pengaturan | `/dashboard/organization/[slug]/menu/settings/{profile,roles,divisions,registration,dues}` |

Tab di dalam halaman memakai query, bukan rute baru: `members?tab=pendaftar`, `finance?tab=verifikasi`, `agenda?buat=1`, `events?tampilan=kalender`.

## 2. Masuk & data

- **Masuk = simulasi persona.** Tombol "Masuk dengan Google" membuka pemilih persona (Raka/Nadia/Aulia); tidak ada OAuth, SDK Google, kata sandi, atau kredensial yang disimpan. Catatan "simulasi" tampil di halaman masuk/daftar.
- Semua data tiruan; perubahan disimpan di `localStorage` dengan awalan `mantra:v1:`. Mengosongkan kunci-kunci itu mengembalikan data demo awal.
- Nomor rekening, email, dan telepon di layar adalah **contoh** (domain `contoh.*`), bukan data asli.
- Unduh dokumen hanya menampilkan Toast (simulasi). Ekspor CSV anggota & laporan kas benar-benar menghasilkan berkas `.csv` di perangkat.
- Pengingat WhatsApp di pengumuman hanya penanda; tidak ada pesan yang terkirim.
- **Aulia (§8.4):** satu sumber data — pendaftar HMTI berstatus "menunggu" sampai Nadia menerimanya di S09/S09d. Setelah diterima ia pindah ke daftar anggota dan notifikasi "Selamat, kamu diterima di HMTI!" muncul di akun Aulia.

## 3. Perbaikan §8

| No | Keputusan |
|---|---|
| 8.1 | Token `--mt-brand-logo-mark` / `--mt-brand-logo-on` di `src/styles/token-koreksi.css`, dipakai komponen `Logo` (navbar, sidebar, rail, masuk/daftar). **Footer** tetap memakai pasangan `text-inverse` / `bg-footer`: di light, `logo-mark` (#15224F) sama dengan latar footer sehingga justru hilang. Dicek terlihat di light & dark. |
| 8.2 | `[data-surface="raised"]` dipasang di Menu, Filter, Modal, BottomSheet, popover notifikasi & akun, dan toolbar melayang form builder. Di dark `--mt-bg-hover` = #4C535E di dalamnya (#444B56 di luar). |
| 8.3 | Tombol "Pengaturan" di header workspace diganti "Lihat web organisasi" (Secondary, ikon external-link, tab baru). |
| 8.6 | Semua tombol isi memakai Primary navy / Secondary / Ghost. Varian `danger` hanya dipakai pada tombol konfirmasi tindakan merusak (hapus, batalkan, tolak) di dalam modal konfirmasi — bukan maroon/oranye/hijau. Audit warna otomatis menolak tombol `action-accent`. |
| 8.7 | `min-width: 0` global pada input/textarea/select; komponen `Field` menampilkan "Maks. N karakter" + hitungan, dan validasi panjang di setiap form. |
| 8.8 | Cincin `:focus-visible` 2px `border/focus` + offset 2px secara global. Kalender memakai roving tabindex + panah keyboard. |

## 4. Turunan responsif yang disengaja

- **Kartu Stat:** angka panjang (mis. saldo kas `Rp12.480.000`) mengecil mengikuti lebar kartu (container query) agar tetap utuh di grid 2×2 HP; angka pendek tetap `Angka/Stat` 28px.
- **Form builder S10d (HP):** bar aksi bawah berisi Pertanyaan / Bagian / Pratinjau; di bawah 360px ikonnya disembunyikan agar tiga tombol muat. Panel "Status pendaftaran" ada di tab ketiga "Pengaturan".
- **Pengaturan (HP):** navigasi sub-halaman memakai Select; tablet/desktop memakai daftar tautan di kiri.
- **Peran S10 (HP):** daftar peran → halaman detail dengan tombol kembali; grup izin bisa dilipat (`<details>`).
- **Editor profil publik S10c:** HP = pratinjau di modal layar penuh; tablet = pratinjau di bawah; desktop = berdampingan dengan pengalih Desktop/HP.
- **Target sentuh:** di bawah 768px semua tautan/tombol mandiri minimal 44×44px (logo, breadcrumb, Segmented, titik carousel, tombol hapus kecil memakai area sentuh tambahan `::after`). Di tablet/desktop kembali ke ukuran Figma.
- **Tulis artikel S14b:** judul halaman ("Tulis artikel"/"Ubah artikel") adalah `h1` tersembunyi; judul artikel di pratinjau memakai `h2` agar tetap satu `h1`.

## 5. Hasil pengecekan terakhir

- `bun run lint`: 0 error (3 peringatan lama di `src/db/schema`, di luar cakupan front-end).
- `bun run build`: lulus, 195 halaman.
- `node scripts/audit-warna.js`: lulus.
- Responsif: 29 rute × 6 lebar (320, 390, 834, 1024, 1280, 1440) tanpa scroll horizontal; satu `h1` per halaman (dicek di build produksi).
- Dark mode: P01, S12 (kalender), S09 dicek; logo terlihat; hover di permukaan melayang memakai #4C535E.
- Alur: Aulia ajukan gabung → Nadia terima; Raka unggah bukti iuran → Nadia verifikasi (saldo bertambah); Nadia kirim pengumuman ke divisi → notifikasi Raka; pengaturan iuran tersimpan (proyeksi pemasukan ikut berubah); judul form pendaftaran dan izin peran Staf ("Kirim pengumuman") tetap tersimpan setelah muat ulang, dan Raka langsung mendapat tombol "Tulis pengumuman" — hilang lagi setelah data dikembalikan.

## 6. Belum dikerjakan

- Tangkapan layar otomatis `docs/tangkapan/<rute>-<lebar>-<tema>.png` dan audit axe (§12.3, §12.5) belum dibuat — Playwright/axe belum terpasang di repo. Pengecekan responsif & aksesibilitas dilakukan manual lewat browser + skrip DOM.
- Catatan dev: saat `next dev`, React streaming kadang menyisakan salinan konten di `<div hidden id="S:…">` sehingga ada dua `h1` di DOM (satu tersembunyi, tidak terbaca pembaca layar). Di build produksi hanya ada satu.
