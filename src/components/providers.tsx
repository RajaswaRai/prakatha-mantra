"use client";

import { ProviderTema } from "@/lib/tema";
import { ProviderPersona } from "@/lib/persona";
import { ProviderToast } from "@/components/ui/Toast";

/** Semua provider sisi klien: tema, persona simulasi, toast. */
export function Providers({ children }: { children: React.ReactNode }) {
  return (
    <ProviderTema>
      <ProviderPersona>
        <ProviderToast>{children}</ProviderToast>
      </ProviderPersona>
    </ProviderTema>
  );
}
