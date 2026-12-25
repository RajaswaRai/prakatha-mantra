import { ShellPublik } from "@/components/shell/Publik";

/** Grup 1 · tamu: navbar publik (Beranda, Organisasi, Blog) + footer. */
export default function LayoutPublik({ children }: { children: React.ReactNode }) {
  return <ShellPublik>{children}</ShellPublik>;
}
