import { notFound } from "next/navigation";
import { GaleriKomponen } from "./GaleriKomponen";

export const metadata = { title: "Galeri komponen (DEV)" };

/** Galeri komponen — hanya tersedia saat `next dev` (PROMPT Fase 1). */
export default function HalamanKomponen() {
  if (process.env.NODE_ENV !== "development") notFound();
  return <GaleriKomponen />;
}
