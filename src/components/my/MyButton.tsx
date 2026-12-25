// Tidak dipakai sejak frontend/ui-responsif (Nov 2026) — login kini simulasi persona (src/lib/persona.tsx) & UI baru di src/components/ui. File dipertahankan untuk backend.
import Link from "next/link";

export default function MyButton() {
  return (
    <Link
      className="bg-[#4548A6] px-20 py-3 rounded-md text-white text-sm inline-block"
      href=""
    >
      Jelajahi
    </Link>
  );
}
