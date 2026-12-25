import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/Status";

export default function TidakDitemukan() {
  return (
    <main id="konten-utama" className="mx-auto flex min-h-dvh max-w-xl items-center px-4 py-16">
      <div className="w-full space-y-4">
        <h1 className="mt-heading-h1 text-center text-text-heading">Halaman tidak ditemukan</h1>
        <EmptyState tipe="pencarian" judul="Tautan ini tidak mengarah ke mana pun" isi="Mungkin halamannya sudah dipindah. Kembali ke beranda untuk mencari organisasi atau artikel." aksi={<Button href="/">Ke beranda</Button>} />
      </div>
    </main>
  );
}
