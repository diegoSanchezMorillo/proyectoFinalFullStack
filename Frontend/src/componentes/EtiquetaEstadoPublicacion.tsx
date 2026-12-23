/**
 * EtiquetaEstadoPublicacion.tsx
 * Insignia con el estado de una publicación (borrador, publicada o programada), con color y
 * con el texto.
 */

import { ETIQUETAS_ESTADO_PUBLICACION } from "../config/constantes";
import type { EstadoPublicacion } from "../tipos/publicacion";

type Props = {
  estado: EstadoPublicacion;
};

// Clases de Bootstrap de cada estado.
const CLASES_ESTADO: Record<EstadoPublicacion, string> = {
  BORRADOR: "text-bg-secondary",
  PUBLICADA: "text-bg-primary",
  PROGRAMADA: "text-bg-warning",
};

function EtiquetaEstadoPublicacion({ estado }: Props) {
  return (
    <span className={`badge ${CLASES_ESTADO[estado]}`}>{ETIQUETAS_ESTADO_PUBLICACION[estado]}</span>
  );
}

export default EtiquetaEstadoPublicacion;
