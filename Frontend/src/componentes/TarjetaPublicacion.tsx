/**
 * TarjetaPublicacion.tsx
 * Tarjeta de una publicación en el listado: imagen, categoría, título, resumen, localidades
 * y fecha. Toda la tarjeta es un enlace al detalle.
 */

import { Link } from "react-router";

import type { Publicacion } from "../tipos/publicacion";
import { formatearFecha } from "../utilidades/formatear-fecha";
import { urlImagen } from "../utilidades/url-imagen";

type Props = {
  publicacion: Publicacion;
};

function TarjetaPublicacion({ publicacion }: Props) {
  const imagen = urlImagen(publicacion.imagen);
  const localidades = publicacion.localidades.map((localidad) => localidad.nombre).join(", ");

  return (
    <article className="card h-100">
      {imagen && (
        <div className="ratio ratio-16x9">
          <img src={imagen} className="card-img-top object-fit-cover" alt="" loading="lazy" />
        </div>
      )}
      <div className="card-body d-flex flex-column">
        <p className="small text-body-secondary mb-1">{publicacion.categoria.nombre}</p>
        <h2 className="h5 card-title">
          <Link
            to={`/publicaciones/${publicacion.id}`}
            className="stretched-link text-decoration-none text-reset"
          >
            {publicacion.titulo}
          </Link>
        </h2>
        <p className="card-text">{publicacion.resumen}</p>
        <p className="small text-body-secondary mt-auto mb-0">
          {localidades}
          {publicacion.fechaPublicacion && (
            <>
              {" · "}
              <time dateTime={publicacion.fechaPublicacion}>
                {formatearFecha(publicacion.fechaPublicacion)}
              </time>
            </>
          )}
        </p>
      </div>
    </article>
  );
}

export default TarjetaPublicacion;
