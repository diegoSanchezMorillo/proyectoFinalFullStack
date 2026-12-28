/**
 * FiltroEstadoComentario.tsx
 * Tres botones para elegir qué comentarios se listan: pendientes, aprobados o rechazados. El
 * elegido se ve resaltado. No pide datos: avisa del estado que se pulsa.
 */

import { ETIQUETAS_ESTADO_COMENTARIO } from "../config/constantes";
import type { EstadoComentario } from "../tipos/comentario";

type Props = {
  estado: EstadoComentario;
  alCambiar: (estado: EstadoComentario) => void;
};

export const ESTADOS_COMENTARIO: EstadoComentario[] = ["PENDIENTE", "APROBADO", "RECHAZADO"];

function FiltroEstadoComentario({ estado, alCambiar }: Props) {
  return (
    <div
      className="d-flex flex-wrap gap-2 mb-4"
      role="group"
      aria-label="Estado de los comentarios"
    >
      {ESTADOS_COMENTARIO.map((opcion) => (
        <button
          key={opcion}
          type="button"
          className={opcion === estado ? "btn btn-primary" : "btn btn-outline-primary"}
          aria-pressed={opcion === estado}
          onClick={() => alCambiar(opcion)}
        >
          {ETIQUETAS_ESTADO_COMENTARIO[opcion]}
        </button>
      ))}
    </div>
  );
}

export default FiltroEstadoComentario;
