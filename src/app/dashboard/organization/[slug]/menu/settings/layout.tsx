import { ShellPengaturan } from "@/components/halaman/workspace/Pengaturan";

/** Sub-menu Pengaturan (SET_NAV): Select di HP, daftar vertikal kiri di tablet/desktop. Hanya Ketua (izin "pengaturan"). */
export default function LayoutPengaturan({ children }: { children: React.ReactNode }) {
  return <ShellPengaturan>{children}</ShellPengaturan>;
}
