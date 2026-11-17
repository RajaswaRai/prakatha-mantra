"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";

/**
 * Aksesibilitas: setelah pindah rute, pindahkan fokus ke h1 halaman agar pembaca layar
 * mengumumkan halaman baru. Tidak berjalan pada muat pertama.
 */
export function FokusRute() {
  const pathname = usePathname();
  const pertama = useRef(true);
  useEffect(() => {
    if (pertama.current) {
      pertama.current = false;
      return;
    }
    const t = window.setTimeout(() => {
      const h1 = document.querySelector<HTMLElement>("main h1, h1");
      if (!h1) return;
      if (!h1.hasAttribute("tabindex")) h1.setAttribute("tabindex", "-1");
      h1.focus({ preventScroll: true });
    }, 60);
    return () => window.clearTimeout(t);
  }, [pathname]);
  return null;
}
