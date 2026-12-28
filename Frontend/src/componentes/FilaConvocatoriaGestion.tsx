/**
 * FilaConvocatoriaGestion.tsx
 * Fila de la tabla del panel con una convocatoria: título, tipo y estado, plazo, autor y
 * acciones. Editar solo aparece a quien puede (el autor o un ADMIN) y una cerrada no se puede
 * editar. Borrar solo aparece al ADMIN y pide confirmación.
 */

import { Link } from "react-router";

import { borrarConvocatoria } from "../servicios/convocatorias-gestion.servicio";
import type { Convocatoria } from "../tipos/convocatoria";
import { formatearDia } from "../utilidades/formatear-fecha";
import BotonBorrar from "./BotonBorrar";
import EtiquetasConvocatoria from "./EtiquetasConvocatoria";

type Props = {
  convocatoria: Convocatoria;
  puedeEditar: boolean;
  puedeBorrar: boolean;
  alBorrar: () => void;
};

function FilaConvocatoriaGestion({ convocatoria, puedeEditar, puedeBorrar, alBorrar }: Props) {
  const cerrada = convocatoria.estado === "CERRADA";

  async function borrar() {
    await borrarConvocatoria(convocatoria.id);
    alBorrar();
  }

  return (
    <tr>
      <td>
        {convocatoria.titulo}
        <div className="small text-body-secondary">{convocatoria.organismo}</div>
      </td>
      <td>
        <EtiquetasConvocatoria tipo={convocatoria.tipo} estado={convocatoria.estado} />
      </td>
      <td>
        {formatearDia(convocatoria.fechaInicio)} – {formatearDia(convocatoria.fechaLimite)}
      </td>
      <td>{convocatoria.autor.nombre}</td>
      <td>
        <div className="d-flex flex-wrap align-items-start gap-2">
          {puedeEditar &&
            (cerrada ? (
              <span className="small text-body-secondary">Cerrada: no se puede editar</span>
            ) : (
              <Link
                to={`/panel/convocatorias/${convocatoria.id}`}
                className="btn btn-sm btn-outline-primary"
              >
                Editar
              </Link>
            ))}
          {puedeBorrar && <BotonBorrar alConfirmar={borrar} />}
        </div>
      </td>
    </tr>
  );
}

export default FilaConvocatoriaGestion;
