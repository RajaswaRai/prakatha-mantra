// Tidak dipakai sejak frontend/ui-responsif (Nov 2026) — login kini simulasi persona (src/lib/persona.tsx) & UI baru di src/components/ui. File dipertahankan untuk backend.
interface MyCardProps {
  children: React.ReactNode;
  className?: string;
}

export default function MyCard({ children, className = "" }: MyCardProps) {
  return (
    <div className={`rounded-md p-5 border-2 ${className}`}>{children}</div>
  );
}
