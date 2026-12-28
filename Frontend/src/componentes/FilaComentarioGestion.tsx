/**
 * FilaComentarioGestion.tsx
 * Fila de la tabla de moderación con un comentario: su texto, autor y contenido, su estado y
 * las acciones. Aprobar y rechazar aparecen según el estado (no se repite el actual) y borrar
 * solo al ADMIN, con confirmación. Tras cualquier cambio avisa con alCambiar.
 */

import { useState } from "react";
import { Link } from "react-router";

import { borrarComentario } from "../servicios/comentarios.servicio";
import { moderarComentario } from "../servicios/comentarios-gestion.servicio";
import type { ComentarioModeracion, EstadoModeracion } from "../tipos/comentario";
import { destinoDeComentario } from "../utilidades/destino-comentario";
import { mensajeDeError } from "../utilidades/errores-formulario";
import { formatearFecha } from "../utilidades/formatear-fecha";
import BotonBorrar from "./BotonBorrar";
import EtiquetaEstadoComentario from "./EtiquetaEstadoComentario";

type Props = {
  comentario: ComentarioModeracion;
  puedeBorrar: boolean;
  alCambiar: () => void;
};

function FilaComentarioGestion({ comentario, puedeBorrar, alCambiar }: Props) {
  const [moderando, setModerando] = useState(false);
  const [error, setError] = useState("");

  const destino = destinoDeComentario(comentario);

  async function moderar(estado: EstadoModeracion) {
    setError("");
    setModerando(true);
    try {
      await moderarComentario(comentario.id, estado);
      alCambiar();
    } catch (fallo) {
      setError(mensajeDeError(fallo));
      setModerando(false);
    }
  }

  async function borrar() {
    await borrarComentario(comentario.id);
    alCambiar();
  }

  return (
    <tr>
      <td>
        <div className="texto-con-saltos">{comentario.contenido}</div>
        <div className="small text-body-secondary">
          Por {comentario.autor.nombre}, el {formatearFecha(comentario.creadoEn)}
        </div>
        {destino && (
          <div className="small">
            En <Link to={destino.ruta}>{destino.titulo}</Link>
          </div>
        )}
      </td>
      <td>
        <EtiquetaEstadoComentario estado={comentario.estado} />
        {comentario.moderador && comentario.moderadoEn && (
          <div className="small text-body-secondary">
            Moderado por {comentario.moderador.nombre} el {formatearFecha(comentario.moderadoEn)}
          </div>
        )}
      </td>
      <td>
        {error && (
          <div className="alert alert-danger py-1 px-2 small" role="alert">
            {error}
          </div>
        )}
        <div className="d-flex flex-wrap align-items-start gap-2">
          {comentario.estado !== "APROBADO" && (
            <button
              type="button"
              className="btn btn-sm btn-success"
              disabled={moderando}
              onClick={() => moderar("APROBADO")}
            >
              Aprobar
            </button>
          )}
          {comentario.estado !== "RECHAZADO" && (
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              disabled={moderando}
              onClick={() => moderar("RECHAZADO")}
            >
              Rechazar
            </button>
          )}
          {puedeBorrar && <BotonBorrar alConfirmar={borrar} />}
        </div>
      </td>
    </tr>
  );
}

export default FilaComentarioGestion;
