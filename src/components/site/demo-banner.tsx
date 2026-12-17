import { brand } from "@/config/brand";

/** Banner persistente que señala el modo demo con datos ficticios. */
export function DemoBanner() {
  if (!brand.demoMode) return null;
  return (
    <div
      role="status"
      className="bg-azul px-4 py-2 text-center text-sm text-white/90"
    >
      Versión de demostración · Datos y contenidos 100% ficticios · No apta para
      uso real
    </div>
  );
}
