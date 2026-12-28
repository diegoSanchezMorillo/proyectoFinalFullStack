/**
 * FilaPublicacionGestion.tsx
 * Fila de la tabla del panel con una publicación: título, estado, fecha y acciones. Editar
 * lleva al formulario. Borrar solo aparece si el usuario puede (ADMIN) y pide confirmación.
 */

import { Link } from "react-router";

import { borrarPublicacion } from "../servicios/publicaciones-gestion.servicio";
import type { PublicacionGestion } from "../tipos/publicacion";
import { textoFechaPublicacion } from "../utilidades/fecha-publicacion";
import BotonBorrar from "./BotonBorrar";
import EtiquetaEstadoPublicacion from "./EtiquetaEstadoPublicacion";

type Props = {
  publicacion: PublicacionGestion;
  puedeBorrar: boolean;
  alBorrar: () => void;
};

function FilaPublicacionGestion({ publicacion, puedeBorrar, alBorrar }: Props) {
  async function borrar() {
    await borrarPublicacion(publicacion.id);
    alBorrar();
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
        <div className="d-flex flex-wrap align-items-start gap-2">
          <Link
            to={`/panel/publicaciones/${publicacion.id}`}
            className="btn btn-sm btn-outline-primary"
          >
            Editar
          </Link>
          {puedeBorrar && <BotonBorrar alConfirmar={borrar} />}
        </div>
      </td>
    </tr>
  );
}

export default FilaPublicacionGestion;
