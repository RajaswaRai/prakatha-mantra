"use client";

import { useState } from "react";
import { BellOff, CheckCheck } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Tab } from "@/components/ui/Navigasi";
import { EmptyState, KeadaanMuat, SkeletonDaftar } from "@/components/ui/Status";
import { useToast } from "@/components/ui/Toast";
import { IsiHalaman, KepalaHalaman } from "@/components/shell/Mahasiswa";
import { ItemNotifikasi } from "@/components/shell/PanelNotifikasi";
import { usePersona } from "@/lib/persona";
import { useMuat } from "@/services/inti";
import { useNotifikasi } from "@/services/mahasiswa";

/** S15 · Notifikasi (halaman penuh; di HP menggantikan dropdown topbar). */
export function HalamanNotifikasi() {
  const { persona } = usePersona();
  const toast = useToast();
  const { status, ulangi } = useMuat("notifikasi");
  const { daftar, belum, tandai, tandaiSemua } = useNotifikasi(persona?.id);
  const [tab, setTab] = useState("semua");
  const tampil = tab === "belum" ? daftar.filter((n) => !n.dibaca) : daftar;

  return (
    <IsiHalaman lebar="4xl">
      <KepalaHalaman
        judul="Notifikasi"
        deskripsi={belum ? `${belum} belum dibaca` : "Semua notifikasi sudah dibaca"}
        aksi={
          belum ? (
            <Button
              varian="secondary"
              ikonKiri={CheckCheck}
              onClick={() => {
                tandaiSemua();
                toast({ judul: "Semua notifikasi ditandai dibaca", jenis: "sukses" });
              }}
            >
              Tandai semua dibaca
            </Button>
          ) : undefined
        }
      />
      <Tab
        label="Saring notifikasi"
        aktif={tab}
        onPilih={setTab}
        item={[
          { id: "semua", label: "Semua", hitungan: daftar.length },
          { id: "belum", label: "Belum dibaca", hitungan: belum },
        ]}
      />
      <KeadaanMuat status={status} onUlangi={ulangi} skeleton={<SkeletonDaftar baris={5} />}>
        {tampil.length ? (
          <div className="-mx-4 overflow-hidden border-y border-border-default bg-bg-surface md:mx-0 md:rounded-xl md:border">
            {tampil.map((n) => (
              <ItemNotifikasi key={n.id} n={n} onBuka={() => tandai(n.id)} />
            ))}
          </div>
        ) : (
          <EmptyState
            ikon={BellOff}
            judul={tab === "belum" ? "Tidak ada notifikasi baru" : "Belum ada notifikasi"}
            isi="Kabar dari organisasi, acara, dan iuranmu akan muncul di sini."
            aksi={
              tab === "belum" ? (
                <Button varian="secondary" onClick={() => setTab("semua")}>
                  Lihat semua
                </Button>
              ) : undefined
            }
          />
        )}
      </KeadaanMuat>
    </IsiHalaman>
  );
}
