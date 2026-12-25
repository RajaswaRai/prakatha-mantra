import { Suspense } from "react";
import { connection } from "next/server";

async function Koneksi() {
  await connection();
  return null;
}

/**
 * Penanda bahwa halaman sengaja memiliki bagian dinamis (mis. judul tab dari
 * `generateMetadata` yang membaca params). Tidak merender apa pun; dibungkus
 * Suspense agar isi statis tetap masuk ke shell prarender.
 * Lihat docs Next: generate-metadata › "runtime data in generateMetadata()".
 */
export function PenandaDinamis() {
  return (
    <Suspense>
      <Koneksi />
    </Suspense>
  );
}
