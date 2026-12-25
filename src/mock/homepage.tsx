// Tidak dipakai sejak frontend/ui-responsif (Nov 2026) — login kini simulasi persona (src/lib/persona.tsx) & UI baru di src/components/ui. File dipertahankan untuk backend.
import "../styles.css";

export default function BerandaPublikSimpulKampus() {
  return (
    <div className="w-[1440px] h-[2770px] flex flex-col items-start overflow-hidden bg-[#f7f3eb]">
      {/* NAVIGATION + HERO */}
      <div className="shrink-0 self-stretch flex flex-col items-start overflow-hidden">
        <div className="shrink-0 h-[88px] self-stretch flex justify-between items-center py-0 px-[72px] overflow-hidden bg-[#f7f3eb] shadow-[inset_0_-1px_0_0_#ece5d7]">
          <div className="shrink-0 flex items-center gap-2.5 overflow-hidden">
            <img
              className="shrink-0 w-[29px] h-[29px]"
              src="data:image/svg+xml;base64,…(network.svg, 1 KB)"
              alt="network"
            />
            <p className="shrink-0 font-['Inter',_sans-serif] text-[length:19px] font-semibold text-[#202735] whitespace-nowrap">
              simpul kampus
            </p>
          </div>
          <div className="shrink-0 flex items-start gap-8 overflow-hidden">
            <label className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-semibold leading-[20px] text-[#4548a6] whitespace-nowrap">
              Beranda
            </label>
            <p className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-normal leading-[20px] text-[#707888] whitespace-nowrap">
              Organisasi
            </p>
            <p className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-normal leading-[20px] text-[#707888] whitespace-nowrap">
              Acara
            </p>
            <p className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-normal leading-[20px] text-[#707888] whitespace-nowrap">
              Jurnal kampus
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-3 overflow-hidden">
            <label className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-semibold leading-[20px] text-[#4548a6] whitespace-nowrap">
              Masuk
            </label>
            <div className="shrink-0 flex items-center gap-2 py-[11px] px-4 rounded-[8px] overflow-hidden bg-[#4548a6]">
              <label className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-semibold leading-[20px] text-[#ffffff] whitespace-nowrap">
                Buat akun
              </label>
            </div>
          </div>
        </div>
        <div className="shrink-0 self-stretch flex items-center gap-[58px] pt-16 pr-[72px] pb-[60px] pl-[72px] overflow-hidden">
          <div className="flex-1 min-w-0 flex flex-col items-start gap-[25px] overflow-hidden">
            <div className="shrink-0 flex items-center gap-2.5 overflow-hidden">
              <div className="shrink-0 w-[30px] h-0.5 bg-[#237a62]"></div>
              <label className="shrink-0 font-['Inter',_sans-serif] text-[length:11px] font-semibold leading-[17px] text-[#237a62] whitespace-nowrap">
                DARI KAMPUS, UNTUK DAMPAK YANG LEBIH LUAS
              </label>
            </div>
            <p className="shrink-0 self-stretch font-['Lora',_sans-serif] text-[length:60px] font-normal leading-[68px] tracking-[-2px] text-[#202735]">
              Temukan ruangmu.
              <br />
              Tumbuh bersama.
            </p>
            <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:16px] font-normal leading-[24px] text-[#707888]">
              Ide besar berawal dari pertemuan sederhana. Temukan organisasi,
              ikuti kegiatan, dan kelola langkahmu bersama komunitas Universitas
              Nusantara.
            </p>
            <div className="shrink-0 flex items-start gap-3 overflow-hidden">
              <div className="shrink-0 flex items-center gap-2 py-[11px] px-4 rounded-[8px] overflow-hidden bg-[#4548a6]">
                <img
                  className="shrink-0 w-4 h-4"
                  src="data:image/svg+xml;base64,…(arrow-up-right.svg, 1 KB)"
                  alt="arrow-up-right"
                />
                <label className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-semibold leading-[20px] text-[#ffffff] whitespace-nowrap">
                  Jelajahi organisasi
                </label>
              </div>
              <div className="shrink-0 flex items-center gap-2 py-[11px] px-4 rounded-[8px] overflow-hidden bg-[#ffffff] [outline:1px_solid_#e3e6ed] [outline-offset:-1px]">
                <label className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-semibold leading-[20px] text-[#202735] whitespace-nowrap">
                  Lihat acara kampus
                </label>
              </div>
            </div>
            <div className="shrink-0 flex items-start gap-6 pt-4 pr-0 pb-0 pl-0 overflow-hidden">
              <div className="shrink-0 flex flex-col items-start overflow-hidden">
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:28px] font-semibold leading-[42px] text-[#4548a6]">
                  32
                </p>
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:12px] font-normal leading-[18px] text-[#707888]">
                  organisasi terdaftar
                </p>
              </div>
              <div className="shrink-0 w-[1px] h-[45px] bg-[#ece5d7]"></div>
              <div className="shrink-0 flex flex-col items-start overflow-hidden">
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:28px] font-semibold leading-[42px] text-[#4548a6]">
                  2.846
                </p>
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:12px] font-normal leading-[18px] text-[#707888]">
                  mahasiswa terhubung
                </p>
              </div>
            </div>
          </div>
          <div className="shrink-0 w-[610px] h-[500px] flex flex-col items-start rounded-[110px_18px_18px_18px] overflow-hidden relative">
            <img
              className="shrink-0 h-[500px] w-[610px] object-cover"
              src="data:image/jpeg;base64,…(mahasiswa-berkolaborasi.jpg, 267 KB)"
              alt="Mahasiswa berkolaborasi"
            />
            <div className="absolute left-6 top-[410px] w-[562px] h-[66px] flex items-center gap-3 p-[18px] rounded-[10px] overflow-hidden bg-[#f7f3eb]">
              <div className="shrink-0 flex items-start py-1 px-[9px] rounded-[100px] overflow-hidden bg-[#eaf5ef]">
                <label className="shrink-0 font-['Inter',_sans-serif] text-[length:11px] font-semibold leading-[17px] text-[#237a62] whitespace-nowrap">
                  Cerita komunitas
                </label>
              </div>
              <label className="flex-1 min-w-0 font-['Inter',_sans-serif] text-[length:13px] font-semibold leading-[20px] text-[#202735]">
                Berbeda minat, satu semangat.
              </label>
              <p className="shrink-0 font-['Inter',_sans-serif] text-[length:20px] font-normal leading-[30px] text-[#4548a6] whitespace-nowrap">
                ↗
              </p>
            </div>
          </div>
        </div>
        <div className="shrink-0 self-stretch flex justify-between items-start py-6 px-[72px] overflow-hidden shadow-[inset_0_1px_0_0_#ece5d7,_inset_0_-1px_0_0_#ece5d7]">
          <div className="shrink-0 flex items-center gap-2.5 overflow-hidden">
            <label className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-semibold leading-[20px] text-[#237a62] whitespace-nowrap">
              01
            </label>
            <p className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-normal leading-[20px] text-[#202735] whitespace-nowrap">
              Satu akun untuk seluruh kegiatan
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-2.5 overflow-hidden">
            <label className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-semibold leading-[20px] text-[#237a62] whitespace-nowrap">
              02
            </label>
            <p className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-normal leading-[20px] text-[#202735] whitespace-nowrap">
              Administrasi lebih tertata
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-2.5 overflow-hidden">
            <label className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-semibold leading-[20px] text-[#237a62] whitespace-nowrap">
              03
            </label>
            <p className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-normal leading-[20px] text-[#202735] whitespace-nowrap">
              Kolaborasi lintas organisasi
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-2.5 overflow-hidden">
            <label className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-semibold leading-[20px] text-[#237a62] whitespace-nowrap">
              04
            </label>
            <p className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-normal leading-[20px] text-[#202735] whitespace-nowrap">
              Transparan, dari awal hingga akhir
            </p>
          </div>
        </div>
      </div>

      {/* ORGANIZATIONS */}
      <div className="shrink-0 self-stretch flex flex-col items-start gap-16 py-16 px-[72px] overflow-hidden">
        <div className="shrink-0 self-stretch flex flex-col items-start gap-[26px] overflow-hidden">
          <div className="shrink-0 self-stretch flex justify-between items-end overflow-hidden">
            <div className="flex-1 min-w-0 flex flex-col items-start gap-3.5 overflow-hidden">
              <label className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:11px] font-semibold leading-[17px] text-[#4548a6]">
                KENALI KOMUNITASMU
              </label>
              <p className="shrink-0 self-stretch font-['Lora',_sans-serif] text-[length:46px] font-normal leading-[69px] text-[#202735]">
                Banyak minat. Banyak kemungkinan.
              </p>
              <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:16px] font-normal leading-[24px] text-[#707888]">
                Dari teknologi hingga pengabdian, ada ruang untuk setiap rasa
                ingin tahu.
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-2 py-[11px] px-4 rounded-[8px] overflow-hidden bg-[#ffffff] [outline:1px_solid_#e3e6ed] [outline-offset:-1px]">
              <label className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-semibold leading-[20px] text-[#202735] whitespace-nowrap">
                Semua organisasi →
              </label>
            </div>
          </div>
          <div className="shrink-0 self-stretch flex items-start gap-5 overflow-hidden">
            <div className="flex-1 min-w-0 flex flex-col items-start gap-5 p-[25px] rounded-[12px] overflow-hidden bg-[#ffffff] [outline:1px_solid_#ece5d7] [outline-offset:-1px]">
              <div className="shrink-0 self-stretch flex justify-between items-start overflow-hidden">
                <div className="shrink-0 w-[58px] h-[58px] flex justify-center items-center rounded-[12px] overflow-hidden bg-[#eeeefa]">
                  <label className="shrink-0 font-['Inter',_sans-serif] text-[length:14px] font-semibold leading-[21px] text-[#4548a6] whitespace-nowrap">
                    HMTI
                  </label>
                </div>
                <div className="shrink-0 flex items-start py-1 px-[9px] rounded-[100px] overflow-hidden bg-[#eaf5ef]">
                  <label className="shrink-0 font-['Inter',_sans-serif] text-[length:11px] font-semibold leading-[17px] text-[#237a62] whitespace-nowrap">
                    Terverifikasi
                  </label>
                </div>
              </div>
              <div className="shrink-0 self-stretch flex flex-col items-start gap-2 overflow-hidden">
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:11px] font-normal leading-[17px] text-[#707888]">
                  Himpunan mahasiswa
                </p>
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:20px] font-semibold leading-[30px] text-[#202735]">
                  Himpunan Mahasiswa Teknik Informatika
                </p>
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:13px] font-normal leading-[20px] text-[#707888]">
                  Belajar teknologi, membangun karya, berbagi dampak.
                </p>
              </div>
              <div className="shrink-0 self-stretch flex justify-between items-start overflow-hidden">
                <p className="shrink-0 font-['Inter',_sans-serif] text-[length:12px] font-normal leading-[18px] text-[#707888] whitespace-nowrap">
                  128 anggota
                </p>
                <label className="shrink-0 font-['Inter',_sans-serif] text-[length:12px] font-semibold leading-[18px] text-[#4548a6] whitespace-nowrap">
                  Lihat profil ↗
                </label>
              </div>
            </div>
            <div className="flex-1 min-w-0 flex flex-col items-start gap-5 p-[25px] rounded-[12px] overflow-hidden bg-[#ffffff] [outline:1px_solid_#ece5d7] [outline-offset:-1px]">
              <div className="shrink-0 self-stretch flex justify-between items-start overflow-hidden">
                <div className="shrink-0 w-[58px] h-[58px] flex justify-center items-center rounded-[12px] overflow-hidden bg-[#eaf5ef]">
                  <label className="shrink-0 font-['Inter',_sans-serif] text-[length:14px] font-semibold leading-[21px] text-[#237a62] whitespace-nowrap">
                    PAL
                  </label>
                </div>
                <div className="shrink-0 flex items-start py-1 px-[9px] rounded-[100px] overflow-hidden bg-[#eaf5ef]">
                  <label className="shrink-0 font-['Inter',_sans-serif] text-[length:11px] font-semibold leading-[17px] text-[#237a62] whitespace-nowrap">
                    Terverifikasi
                  </label>
                </div>
              </div>
              <div className="shrink-0 self-stretch flex flex-col items-start gap-2 overflow-hidden">
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:11px] font-normal leading-[17px] text-[#707888]">
                  Unit kegiatan mahasiswa
                </p>
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:20px] font-semibold leading-[30px] text-[#202735]">
                  Mahasiswa Pecinta Alam Lestari
                </p>
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:13px] font-normal leading-[20px] text-[#707888]">
                  Menjelajah alam dan merawat bumi bersama.
                </p>
              </div>
              <div className="shrink-0 self-stretch flex justify-between items-start overflow-hidden">
                <p className="shrink-0 font-['Inter',_sans-serif] text-[length:12px] font-normal leading-[18px] text-[#707888] whitespace-nowrap">
                  86 anggota
                </p>
                <label className="shrink-0 font-['Inter',_sans-serif] text-[length:12px] font-semibold leading-[18px] text-[#4548a6] whitespace-nowrap">
                  Lihat profil ↗
                </label>
              </div>
            </div>
            <div className="flex-1 min-w-0 flex flex-col items-start gap-5 p-[25px] rounded-[12px] overflow-hidden bg-[#ffffff] [outline:1px_solid_#ece5d7] [outline-offset:-1px]">
              <div className="shrink-0 self-stretch flex justify-between items-start overflow-hidden">
                <div className="shrink-0 w-[58px] h-[58px] flex justify-center items-center rounded-[12px] overflow-hidden bg-[#eeeefa]">
                  <label className="shrink-0 font-['Inter',_sans-serif] text-[length:14px] font-semibold leading-[21px] text-[#4548a6] whitespace-nowrap">
                    BEM
                  </label>
                </div>
                <div className="shrink-0 flex items-start py-1 px-[9px] rounded-[100px] overflow-hidden bg-[#eaf5ef]">
                  <label className="shrink-0 font-['Inter',_sans-serif] text-[length:11px] font-semibold leading-[17px] text-[#237a62] whitespace-nowrap">
                    Terverifikasi
                  </label>
                </div>
              </div>
              <div className="shrink-0 self-stretch flex flex-col items-start gap-2 overflow-hidden">
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:11px] font-normal leading-[17px] text-[#707888]">
                  Lembaga mahasiswa
                </p>
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:20px] font-semibold leading-[30px] text-[#202735]">
                  Badan Eksekutif Mahasiswa
                </p>
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:13px] font-normal leading-[20px] text-[#707888]">
                  Menghubungkan aspirasi dan aksi mahasiswa.
                </p>
              </div>
              <div className="shrink-0 self-stretch flex justify-between items-start overflow-hidden">
                <p className="shrink-0 font-['Inter',_sans-serif] text-[length:12px] font-normal leading-[18px] text-[#707888] whitespace-nowrap">
                  64 anggota
                </p>
                <label className="shrink-0 font-['Inter',_sans-serif] text-[length:12px] font-semibold leading-[18px] text-[#4548a6] whitespace-nowrap">
                  Lihat profil ↗
                </label>
              </div>
            </div>
          </div>
        </div>
        <div className="shrink-0 self-stretch flex flex-col items-start gap-[26px] overflow-hidden">
          <div className="shrink-0 self-stretch flex justify-between items-end overflow-hidden">
            <div className="flex-1 min-w-0 flex flex-col items-start gap-3.5 overflow-hidden">
              <label className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:11px] font-semibold leading-[17px] text-[#4548a6]">
                JANGAN LEWATKAN
              </label>
              <p className="shrink-0 self-stretch font-['Lora',_sans-serif] text-[length:46px] font-normal leading-[69px] text-[#202735]">
                Bertemu, belajar, bergerak.
              </p>
              <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:16px] font-normal leading-[24px] text-[#707888]">
                Agenda terdekat yang terbuka untuk seluruh mahasiswa.
              </p>
            </div>
            <div className="shrink-0 flex items-center gap-2 py-[11px] px-4 rounded-[8px] overflow-hidden bg-[#ffffff] [outline:1px_solid_#e3e6ed] [outline-offset:-1px]">
              <label className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-semibold leading-[20px] text-[#202735] whitespace-nowrap">
                Semua acara →
              </label>
            </div>
          </div>
          <div className="shrink-0 self-stretch flex items-start gap-6 overflow-hidden">
            <div className="flex-1 min-w-0 flex items-start gap-5 p-4 rounded-[12px] overflow-hidden bg-[#ffffff]">
              <div className="shrink-0 w-[210px] flex flex-col items-start overflow-hidden">
                <img
                  className="shrink-0 h-[195px] self-stretch rounded-[12px] object-cover"
                  src="data:image/jpeg;base64,…(foto-editorial.jpg, 178 KB)"
                  alt="Foto editorial"
                />
              </div>
              <div className="flex-1 min-w-0 flex flex-col items-start gap-[11px] overflow-hidden">
                <label className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:11px] font-semibold leading-[17px] text-[#237a62]">
                  24 OKT 2026 · GRATIS
                </label>
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:21px] font-semibold leading-[32px] text-[#202735]">
                  DesignLab 2026: Ide Jadi Karya
                </p>
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:12px] font-normal leading-[18px] text-[#707888]">
                  HMTI · Aula Gedung C · 09.00 WIB
                </p>
                <label className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:12px] font-semibold leading-[18px] text-[#4548a6]">
                  Lihat acara →
                </label>
              </div>
            </div>
            <div className="flex-1 min-w-0 flex items-start gap-5 p-4 rounded-[12px] overflow-hidden bg-[#ffffff]">
              <div className="shrink-0 w-[210px] flex flex-col items-start overflow-hidden">
                <img
                  className="shrink-0 h-[195px] self-stretch rounded-[12px] object-cover"
                  src="data:image/jpeg;base64,…(foto-editorial-2.jpg, 281 KB)"
                  alt="Foto editorial"
                />
              </div>
              <div className="flex-1 min-w-0 flex flex-col items-start gap-[11px] overflow-hidden">
                <label className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:11px] font-semibold leading-[17px] text-[#237a62]">
                  31 OKT 2026 · GRATIS
                </label>
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:21px] font-semibold leading-[32px] text-[#202735]">
                  Aksi Hijau: Tanam untuk Esok
                </p>
                <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:12px] font-normal leading-[18px] text-[#707888]">
                  MPA Lestari · Pesisir Mangunharjo · 06.30 WIB
                </p>
                <label className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:12px] font-semibold leading-[18px] text-[#4548a6]">
                  Lihat acara →
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* BLOG */}
      <div className="shrink-0 self-stretch flex flex-col items-start overflow-hidden">
        <div className="shrink-0 self-stretch flex flex-col items-start gap-[26px] pt-2 pr-[72px] pb-16 pl-[72px] overflow-hidden">
          <div className="shrink-0 self-stretch flex flex-col items-start gap-3.5 overflow-hidden">
            <label className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:11px] font-semibold leading-[17px] text-[#4548a6]">
              CATATAN DARI KAMPUS
            </label>
            <p className="shrink-0 self-stretch font-['Lora',_sans-serif] text-[length:46px] font-normal leading-[69px] text-[#202735]">
              Cerita yang menggerakkan.
            </p>
            <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:16px] font-normal leading-[24px] text-[#707888]">
              Pengalaman, gagasan, dan panduan dari komunitas kita.
            </p>
          </div>
          <div className="shrink-0 self-stretch flex items-start gap-6 overflow-hidden">
            <div className="flex-1 min-w-0 flex flex-col items-start gap-3.5 overflow-hidden">
              <img
                className="shrink-0 h-[210px] self-stretch rounded-[12px] object-cover"
                src="data:image/jpeg;base64,…(foto-editorial-3.jpg, 130 KB)"
                alt="Foto editorial"
              />
              <label className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:11px] font-semibold leading-[17px] text-[#237a62]">
                Panduan organisasi · 16 Oktober 2026
              </label>
              <p className="shrink-0 self-stretch font-['Lora',_sans-serif] text-[length:22px] font-normal leading-[33px] text-[#202735]">
                Organisasi yang sehat dimulai dari serah terima yang baik
              </p>
              <label className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:12px] font-semibold leading-[18px] text-[#4548a6]">
                Baca cerita　↗
              </label>
            </div>
            <div className="flex-1 min-w-0 flex flex-col items-start gap-3.5 overflow-hidden">
              <img
                className="shrink-0 h-[210px] self-stretch rounded-[12px] object-cover"
                src="data:image/jpeg;base64,…(foto-editorial-4.jpg, 340 KB)"
                alt="Foto editorial"
              />
              <label className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:11px] font-semibold leading-[17px] text-[#237a62]">
                Cerita komunitas · 16 Oktober 2026
              </label>
              <p className="shrink-0 self-stretch font-['Lora',_sans-serif] text-[length:22px] font-normal leading-[33px] text-[#202735]">
                Dari satu bibit, tumbuh gerakan yang lebih besar
              </p>
              <label className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:12px] font-semibold leading-[18px] text-[#4548a6]">
                Baca cerita　↗
              </label>
            </div>
            <div className="flex-1 min-w-0 flex flex-col items-start gap-3.5 overflow-hidden">
              <img
                className="shrink-0 h-[210px] self-stretch rounded-[12px] object-cover"
                src="data:image/jpeg;base64,…(foto-editorial-5.jpg, 234 KB)"
                alt="Foto editorial"
              />
              <label className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:11px] font-semibold leading-[17px] text-[#237a62]">
                Kehidupan kampus · 16 Oktober 2026
              </label>
              <p className="shrink-0 self-stretch font-['Lora',_sans-serif] text-[length:22px] font-normal leading-[33px] text-[#202735]">
                Ruang kolaborasi: ketika ide lintas jurusan bertemu
              </p>
              <label className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:12px] font-semibold leading-[18px] text-[#4548a6]">
                Baca cerita　↗
              </label>
            </div>
          </div>
        </div>
        <div className="shrink-0 self-stretch flex justify-between items-center py-12 px-[72px] overflow-hidden bg-[#eeeefa]">
          <div className="shrink-0 w-[840px] flex flex-col items-start gap-3 overflow-hidden">
            <p className="shrink-0 self-stretch font-['Lora',_sans-serif] text-[length:36px] font-normal leading-[54px] text-[#202735]">
              Langkah kecilmu, awal cerita yang besar.
            </p>
            <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:14px] font-normal leading-[21px] text-[#707888]">
              Buat akun mahasiswa dan temukan komunitas untuk tumbuh bersama.
            </p>
          </div>
          <div className="shrink-0 flex items-center gap-2 py-[11px] px-4 rounded-[8px] overflow-hidden bg-[#4548a6]">
            <img
              className="shrink-0 w-4 h-4"
              src="data:image/svg+xml;base64,…(arrow-up-right-2.svg, 1 KB)"
              alt="arrow-up-right"
            />
            <label className="shrink-0 font-['Inter',_sans-serif] text-[length:13px] font-semibold leading-[20px] text-[#ffffff] whitespace-nowrap">
              Mulai perjalananmu
            </label>
          </div>
        </div>
        <div className="shrink-0 self-stretch flex flex-col items-start gap-[26px] py-9 px-[72px] overflow-hidden bg-[#222744]">
          <div className="shrink-0 self-stretch flex items-start gap-16 overflow-hidden">
            <div className="shrink-0 w-[480px] flex flex-col items-start gap-3.5 overflow-hidden">
              <div className="shrink-0 flex items-center gap-2.5 overflow-hidden">
                <img
                  className="shrink-0 w-[29px] h-[29px]"
                  src="data:image/svg+xml;base64,…(network-2.svg, 1 KB)"
                  alt="network"
                />
                <p className="shrink-0 font-['Inter',_sans-serif] text-[length:19px] font-semibold text-[#ffffff] whitespace-nowrap">
                  simpul kampus
                </p>
              </div>
              <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:12px] font-normal leading-[19px] text-[#ced1e0]">
                Ruang bertumbuh, bergerak, dan berdampak bersama.
                <br />
                Platform organisasi mahasiswa Universitas Nusantara.
              </p>
            </div>
            <p className="shrink-0 w-[290px] font-['Inter',_sans-serif] text-[length:12px] font-normal leading-[24px] text-[#ced1e0]">
              <span className="font-semibold text-[#ffffff]">
                Jelajahi
                <br />
              </span>
              Organisasi　　Acara　　Jurnal kampus
            </p>
            <p className="flex-1 min-w-0 font-['Inter',_sans-serif] text-[length:12px] font-normal leading-[24px] text-[#ced1e0]">
              <span className="font-semibold text-[#ffffff]">
                Butuh bantuan?
                <br />
              </span>
              kemahasiswaan@nusantara.ac.id
              <br />
              Senin–Jumat, 08.00–16.00 WIB
            </p>
          </div>
          <p className="shrink-0 self-stretch font-['Inter',_sans-serif] text-[length:11px] font-normal text-[#aeb5cb]">
            © 2026 Simpul Kampus · Universitas
            Nusantara.　　　　　　　　　　　　Kebijakan privasi　 ·　 Ketentuan
            penggunaan
          </p>
        </div>
      </div>
    </div>
  );
}
