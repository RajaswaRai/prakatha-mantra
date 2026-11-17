import type { Metadata } from "next";
import { ShellMahasiswa } from "@/components/shell/Mahasiswa";

export const metadata: Metadata = { title: { default: "Dashboard", template: "%s · Mantra" } };

/**
 * Area dashboard dijaga di klien (persona simulasi di localStorage), jadi isi halaman tidak bisa
 * masuk App Shell statis. Segmen ini boleh "blocking" saat navigasi masuk — lihat docs `instant`.
 */
export const instant = false;

/** Grup 2–3 · mahasiswa masuk: tanpa persona → /login?next=… (simulasi, tanpa OAuth). */
export default function LayoutDashboard({ children }: { children: React.ReactNode }) {
  return <ShellMahasiswa>{children}</ShellMahasiswa>;
}
