import type { Metadata } from "next";
import { BlogSaya } from "@/components/halaman/dashboard/BlogSaya";

export const metadata: Metadata = { title: "Blog saya" };

/** S14 · Blog saya · S14c belum punya tulisan. */
export default function HalamanBlogSaya() {
  return <BlogSaya />;
}

/** Halaman dijaga di klien (persona simulasi) — boleh blocking saat navigasi masuk. */
export const instant = false;
