import type { Metadata } from "next";
import { DaftarBlog } from "@/components/halaman/publik/Blog";

export const metadata: Metadata = { title: "Blog" };

/** P11 · Blog. */
export default function HalamanBlog() {
  return <DaftarBlog />;
}
