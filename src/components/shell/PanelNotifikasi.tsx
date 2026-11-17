"use client";

import Link from "next/link";
import { CalendarDays, CheckCircle2, Megaphone, Newspaper, Receipt, UserPlus, type LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import { EmptyState } from "@/components/ui/Status";
import type { Notifikasi } from "@/data/lainnya";
import type { IdPersona } from "@/data/persona";
import { useNotifikasi } from "@/services/mahasiswa";

export const IKON_NOTIF: Record<Notifikasi["ikon"], LucideIcon> = {
  megaphone: Megaphone,
  calendar: CalendarDays,
  receipt: Receipt,
  "user-plus": UserPlus,
  newspaper: Newspaper,
  check: CheckCircle2,
};

export function ItemNotifikasi({ n, onBuka }: { n: Notifikasi; onBuka?: () => void }) {
  const I = IKON_NOTIF[n.ikon];
  return (
    <Link
      href={n.href}
      onClick={onBuka}
      className={cn(
        "flex gap-3 border-b border-border-subtle px-4 py-3 transition-colors last:border-b-0 hover:bg-bg-hover",
        !n.dibaca && "bg-bg-selected",
      )}
    >
      <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-md bg-bg-surface-sunken text-text-secondary">
        <I size={16} aria-hidden />
      </span>
      <span className="min-w-0 flex-1">
        <span className="mt-body-s-strong block text-text-primary">{n.judul}</span>
        <span className="mt-body-s block text-text-secondary">{n.isi}</span>
        <span className="mt-caption block text-text-muted">{n.waktu}</span>
      </span>
      {!n.dibaca ? (
        <span className="mt-1.5 size-2 shrink-0 rounded-full bg-misc-unread-dot" aria-label="Belum dibaca" role="img" />
      ) : null}
    </Link>
  );
}

/** Panel notifikasi (dropdown topbar). Versi halaman penuh ada di /dashboard/notifications. */
export function PanelNotifikasi({ persona, onTutup, batas = 5 }: { persona: IdPersona; onTutup?: () => void; batas?: number }) {
  const { daftar, belum, tandai, tandaiSemua } = useNotifikasi(persona);
  return (
    <div className="flex max-h-[min(560px,80dvh)] flex-col">
      <div className="flex items-center gap-3 border-b border-border-default px-4 py-3">
        <h2 className="mt-heading-h4 flex-1 text-text-heading">
          Notifikasi {belum ? <span className="mt-label-m text-text-muted">· {belum} baru</span> : null}
        </h2>
        {belum ? (
          <button type="button" onClick={tandaiSemua} className="mt-body-s-strong min-h-9 rounded-sm text-text-link hover:underline">
            Tandai semua dibaca
          </button>
        ) : null}
      </div>
      <div className="scroll-tipis min-h-0 flex-1 overflow-y-auto">
        {daftar.length ? (
          daftar.slice(0, batas).map((n) => (
            <ItemNotifikasi
              key={n.id}
              n={n}
              onBuka={() => {
                tandai(n.id);
                onTutup?.();
              }}
            />
          ))
        ) : (
          <EmptyState judul="Belum ada notifikasi" isi="Kabar dari organisasi dan acaramu akan muncul di sini." ringkas className="m-4" />
        )}
      </div>
      <Link
        href="/dashboard/notifications"
        onClick={onTutup}
        className="mt-body-s-strong border-t border-border-default px-4 py-3 text-center text-text-link hover:bg-bg-hover"
      >
        Lihat semua notifikasi
      </Link>
    </div>
  );
}
