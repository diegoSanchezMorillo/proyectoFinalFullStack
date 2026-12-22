/**
 * EtiquetasConvocatoria.tsx
 * Insignias con el tipo y el estado de una convocatoria. El estado lleva un color distinto
 * según esté abierta, próxima o cerrada.
 */

import { ETIQUETAS_ESTADO, ETIQUETAS_TIPO } from "../config/constantes";
import type { EstadoConvocatoria, TipoConvocatoria } from "../tipos/convocatoria";

type Props = {
  tipo: TipoConvocatoria;
  estado: EstadoConvocatoria;
};

// Clases de Bootstrap de cada estado.
const CLASES_ESTADO: Record<EstadoConvocatoria, string> = {
  ABIERTA: "text-bg-primary",
  PROXIMA: "text-bg-warning",
  CERRADA: "text-bg-secondary",
};

function EtiquetasConvocatoria({ tipo, estado }: Props) {
  return (
    <div className="d-flex flex-wrap gap-2">
      <span className="badge text-bg-light border">{ETIQUETAS_TIPO[tipo]}</span>
      <span className={`badge ${CLASES_ESTADO[estado]}`}>{ETIQUETAS_ESTADO[estado]}</span>
    </div>
  );
}

export default EtiquetasConvocatoria;
