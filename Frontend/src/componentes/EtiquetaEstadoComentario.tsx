/**
 * EtiquetaEstadoComentario.tsx
 * Insignia con el estado de un comentario (pendiente, aprobado o rechazado), con color y con
 * el texto.
 */

import { ETIQUETAS_ESTADO_COMENTARIO } from "../config/constantes";
import type { EstadoComentario } from "../tipos/comentario";

type Props = {
  estado: EstadoComentario;
};

// Clases de Bootstrap de cada estado.
const CLASES_ESTADO: Record<EstadoComentario, string> = {
  APROBADO: "text-bg-primary",
  PENDIENTE: "text-bg-warning",
  RECHAZADO: "text-bg-danger",
};

function EtiquetaEstadoComentario({ estado }: Props) {
  return (
    <span className={`badge ${CLASES_ESTADO[estado]}`}>{ETIQUETAS_ESTADO_COMENTARIO[estado]}</span>
  );
}

export default EtiquetaEstadoComentario;
