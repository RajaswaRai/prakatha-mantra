import type { Metadata } from "next";
import { PengaturanFormPendaftaran } from "@/components/halaman/workspace/FormBuilder";

export const metadata: Metadata = { title: "Pengaturan · Form pendaftaran" };

/** S10d Form builder pendaftaran (ala Google Form). */
export default function Halaman() {
  return <PengaturanFormPendaftaran />;
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
