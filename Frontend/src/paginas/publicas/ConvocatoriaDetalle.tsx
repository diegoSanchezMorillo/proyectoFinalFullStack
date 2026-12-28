/**
 * ConvocatoriaDetalle.tsx
 * Detalle público de una convocatoria: tipo y estado, datos, plazo, descripción y enlace
 * para solicitarla. El id sale de la URL (/convocatorias/:id).
 */

import { useCallback } from "react";
import { Link, useParams } from "react-router";

import EstadoCarga from "../../componentes/EstadoCarga";
import EtiquetasConvocatoria from "../../componentes/EtiquetasConvocatoria";
import SeccionComentarios from "../../componentes/SeccionComentarios";
import { useCarga } from "../../hooks/use-carga";
import { obtenerConvocatoria } from "../../servicios/convocatorias.servicio";
import { formatearDia } from "../../utilidades/formatear-fecha";
import { useTitulo } from "../../hooks/use-titulo";

function ConvocatoriaDetalle() {
  const { id = "" } = useParams();

  const pedir = useCallback(() => obtenerConvocatoria(id), [id]);
  const { datos: convocatoria, cargando, error } = useCarga(pedir);
  useTitulo(convocatoria?.titulo ?? "Convocatoria");

  return (
    <>
      <Link to="/convocatorias" className="d-inline-block mb-3">
        Volver a convocatorias
      </Link>

      <EstadoCarga cargando={cargando} error={error}>
        {convocatoria && (
          <>
            <article>
              <EtiquetasConvocatoria tipo={convocatoria.tipo} estado={convocatoria.estado} />
              <h1 className="mt-3 mb-4">{convocatoria.titulo}</h1>

              {convocatoria.estado === "CERRADA" && (
                <div className="alert alert-secondary" role="status">
                  El plazo de esta convocatoria ha terminado.
                </div>
              )}

              <dl className="row">
                <dt className="col-sm-3">Organismo</dt>
                <dd className="col-sm-9">{convocatoria.organismo}</dd>

                <dt className="col-sm-3">Categoría</dt>
                <dd className="col-sm-9">{convocatoria.categoria.nombre}</dd>

                <dt className="col-sm-3">Localidades</dt>
                <dd className="col-sm-9">
                  {convocatoria.localidades.map((localidad) => localidad.nombre).join(", ")}
                </dd>

                <dt className="col-sm-3">Plazo</dt>
                <dd className="col-sm-9">
                  Del{" "}
                  <time dateTime={convocatoria.fechaInicio}>
                    {formatearDia(convocatoria.fechaInicio)}
                  </time>{" "}
                  al{" "}
                  <time dateTime={convocatoria.fechaLimite}>
                    {formatearDia(convocatoria.fechaLimite)}
                  </time>
                </dd>
              </dl>

              <div className="texto-con-saltos mb-4">{convocatoria.descripcion}</div>

              {convocatoria.enlace && (
                <a
                  href={convocatoria.enlace}
                  className="btn btn-primary"
                  target="_blank"
                  rel="noopener noreferrer"
                >
                  Ir a la web oficial
                </a>
              )}
            </article>

            <SeccionComentarios
              key={convocatoria.id}
              tipo="convocatoria"
              id={convocatoria.id}
              cerrada={convocatoria.estado === "CERRADA"}
            />
          </>
        )}
      </EstadoCarga>
    </>
  );
}

export default ConvocatoriaDetalle;
