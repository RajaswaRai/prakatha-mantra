import { ORGANISASI } from "@/data/organisasi";

/** Semua slug organisasi diprerender agar useParams/usePathname tidak menunda render. */
export function generateStaticParams() {
  return ORGANISASI.map((o) => ({ slug: o.slug }));
}

export default function LayoutOrganisasi({ children }: { children: React.ReactNode }) {
  return children;
}
