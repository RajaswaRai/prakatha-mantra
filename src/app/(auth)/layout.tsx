import { ShellAuth } from "@/components/halaman/auth/Auth";

/** Masuk & daftar hanya lewat Google (simulasi pemilih persona — tanpa OAuth, tanpa kata sandi). */
export default function LayoutAuth({ children }: { children: React.ReactNode }) {
  return <ShellAuth>{children}</ShellAuth>;
}
