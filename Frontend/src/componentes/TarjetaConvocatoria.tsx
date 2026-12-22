/**
 * TarjetaConvocatoria.tsx
 * Tarjeta de una convocatoria en el listado: tipo y estado, título, organismo, categoría,
 * localidades y fecha límite. Toda la tarjeta es un enlace al detalle.
 */

import { Link } from "react-router";

import type { Convocatoria } from "../tipos/convocatoria";
import { formatearDia } from "../utilidades/formatear-fecha";
import EtiquetasConvocatoria from "./EtiquetasConvocatoria";

type Props = {
  convocatoria: Convocatoria;
};

function TarjetaConvocatoria({ convocatoria }: Props) {
  const localidades = convocatoria.localidades.map((localidad) => localidad.nombre).join(", ");

  return (
    <article className="card h-100">
      <div className="card-body d-flex flex-column">
        <EtiquetasConvocatoria tipo={convocatoria.tipo} estado={convocatoria.estado} />
        <h2 className="h5 card-title mt-3">
          <Link
            to={`/convocatorias/${convocatoria.id}`}
            className="stretched-link text-decoration-none text-reset"
          >
            {convocatoria.titulo}
          </Link>
        </h2>
        <p className="card-text mb-1">{convocatoria.organismo}</p>
        <p className="small text-body-secondary">
          {convocatoria.categoria.nombre} · {localidades}
        </p>
        <p className="small fw-semibold mt-auto mb-0">
          Hasta el{" "}
          <time dateTime={convocatoria.fechaLimite}>{formatearDia(convocatoria.fechaLimite)}</time>
        </p>
      </div>
    </article>
  );
}

export default TarjetaConvocatoria;
