/**
 * TarjetaComentarioPropia.tsx
 * Un comentario del usuario con su estado, el enlace al contenido y los botones para
 * editarlo o borrarlo. Borrar pide confirmación con dos botones, sin ventanas del navegador.
 */

import { useState } from "react";
import { Link } from "react-router";

import { ETIQUETAS_ESTADO_COMENTARIO } from "../config/constantes";
import { borrarComentario } from "../servicios/comentarios.servicio";
import type { ComentarioPropio, EstadoComentario } from "../tipos/comentario";
import { formatearFecha } from "../utilidades/formatear-fecha";
import BotonBorrar from "./BotonBorrar";
import EdicionComentario from "./EdicionComentario";

type Props = {
  comentario: ComentarioPropio;
  alEditar: () => void;
  alBorrar: () => void;
};

type Modo = "ver" | "editar";

// Clases de Bootstrap de cada estado.
const CLASES_ESTADO: Record<EstadoComentario, string> = {
  APROBADO: "text-bg-primary",
  PENDIENTE: "text-bg-warning",
  RECHAZADO: "text-bg-danger",
};

// Ruta y título del contenido al que pertenece el comentario.
function destinoDe(comentario: ComentarioPropio) {
  if (comentario.publicacion) {
    return {
      ruta: `/publicaciones/${comentario.publicacion.id}`,
      titulo: comentario.publicacion.titulo,
    };
  }
  if (comentario.convocatoria) {
    return {
      ruta: `/convocatorias/${comentario.convocatoria.id}`,
      titulo: comentario.convocatoria.titulo,
    };
  }
  return null;
}

function TarjetaComentarioPropia({ comentario, alEditar, alBorrar }: Props) {
  const [modo, setModo] = useState<Modo>("ver");

  const destino = destinoDe(comentario);

  async function borrar() {
    await borrarComentario(comentario.id);
    alBorrar();
  }

  return (
    <article className="border rounded p-3 mb-3">
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <span className={`badge ${CLASES_ESTADO[comentario.estado]}`}>
          {ETIQUETAS_ESTADO_COMENTARIO[comentario.estado]}
        </span>
        <time className="text-body-secondary" dateTime={comentario.creadoEn}>
          {formatearFecha(comentario.creadoEn)}
        </time>
      </div>

      {destino && (
        <p className="mb-2">
          En <Link to={destino.ruta}>{destino.titulo}</Link>
        </p>
      )}

      {modo === "editar" ? (
        <EdicionComentario
          comentario={comentario}
          alGuardar={alEditar}
          alCancelar={() => setModo("ver")}
        />
      ) : (
        <>
          <div className="texto-con-saltos mb-3">{comentario.contenido}</div>

          <div className="d-flex flex-wrap align-items-start gap-2">
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() => setModo("editar")}
            >
              Editar
            </button>
            <BotonBorrar alConfirmar={borrar} pregunta="¿Seguro que quieres borrarlo?" />
          </div>
        </>
      )}
    </article>
  );
}

export default TarjetaComentarioPropia;
