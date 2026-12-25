import type { Metadata } from "next";
import { PengaturanProfil } from "@/components/halaman/workspace/Pengaturan";

export const metadata: Metadata = { title: "Pengaturan · Profil publik" };

/** S10c Editor halaman publik. */
export default function Halaman() {
  return <PengaturanProfil />;
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
