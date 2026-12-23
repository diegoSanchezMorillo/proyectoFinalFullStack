/**
 * FilaPublicacionGestion.tsx
 * Fila de la tabla del panel con una publicación: título, estado, fecha y acciones. Editar
 * lleva al formulario. Borrar solo aparece si el usuario puede (ADMIN) y pide confirmación
 * con dos botones.
 */

import { useState } from "react";
import { Link } from "react-router";

import { borrarPublicacion } from "../servicios/publicaciones-gestion.servicio";
import type { PublicacionGestion } from "../tipos/publicacion";
import { mensajeDeError } from "../utilidades/errores-formulario";
import { textoFechaPublicacion } from "../utilidades/fecha-publicacion";
import EtiquetaEstadoPublicacion from "./EtiquetaEstadoPublicacion";

type Props = {
  publicacion: PublicacionGestion;
  puedeBorrar: boolean;
  alBorrar: () => void;
};

function FilaPublicacionGestion({ publicacion, puedeBorrar, alBorrar }: Props) {
  const [confirmando, setConfirmando] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const [error, setError] = useState("");

  async function confirmarBorrado() {
    setError("");
    setBorrando(true);
    try {
      await borrarPublicacion(publicacion.id);
      alBorrar();
    } catch (fallo) {
      setError(mensajeDeError(fallo));
      setBorrando(false);
    }
  }

  return (
    <tr>
      <td>
        {publicacion.titulo}
        <div className="small text-body-secondary">{publicacion.categoria.nombre}</div>
      </td>
      <td>
        <EtiquetaEstadoPublicacion estado={publicacion.estado} />
      </td>
      <td>
        {publicacion.fechaPublicacion
          ? textoFechaPublicacion(publicacion.estado, publicacion.fechaPublicacion)
          : "—"}
      </td>
      <td>
        {error && (
          <div className="alert alert-danger py-1 px-2 small" role="alert">
            {error}
          </div>
        )}

        {confirmando ? (
          <div className="d-flex flex-wrap align-items-center gap-2">
            <span>¿Seguro?</span>
            <button
              type="button"
              className="btn btn-sm btn-danger"
              disabled={borrando}
              onClick={confirmarBorrado}
            >
              {borrando ? "Borrando..." : "Sí, borrar"}
            </button>
            <button
              type="button"
              className="btn btn-sm btn-outline-secondary"
              disabled={borrando}
              onClick={() => setConfirmando(false)}
            >
              No
            </button>
          </div>
        ) : (
          <div className="d-flex gap-2">
            <Link
              to={`/panel/publicaciones/${publicacion.id}`}
              className="btn btn-sm btn-outline-primary"
            >
              Editar
            </Link>
            {puedeBorrar && (
              <button
                type="button"
                className="btn btn-sm btn-outline-danger"
                onClick={() => setConfirmando(true)}
              >
                Borrar
              </button>
            )}
          </div>
        )}
      </td>
    </tr>
  );
}

export default FilaPublicacionGestion;
