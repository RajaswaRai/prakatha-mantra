import { Suspense } from "react";
import { ShellWorkspace } from "@/components/shell/Workspace";
import { IsiHalaman } from "@/components/shell/Mahasiswa";
import { SkeletonDaftar } from "@/components/ui/Status";

/** Workspace organisasi: header + tab (mode anggota S08 / pengurus S09). */
export default function LayoutWorkspace({ children }: { children: React.ReactNode }) {
  return (
    <Suspense
      fallback={
        <IsiHalaman lebar="7xl">
          <SkeletonDaftar tipe="kartu" baris={2} />
        </IsiHalaman>
      }
    >
      <ShellWorkspace>{children}</ShellWorkspace>
    </Suspense>
  );
}
