/**
 * PublicacionDetalle.tsx
 * Detalle público de una publicación: imagen, datos y contenido completo.
 * El id sale de la URL (/publicaciones/:id).
 */

import { useCallback } from "react";
import { Link, useParams } from "react-router";

import EstadoCarga from "../../componentes/EstadoCarga";
import SeccionComentarios from "../../componentes/SeccionComentarios";
import { useCarga } from "../../hooks/use-carga";
import { obtenerPublicacion } from "../../servicios/publicaciones.servicio";
import { formatearFecha } from "../../utilidades/formatear-fecha";
import { urlImagen } from "../../utilidades/url-imagen";
import { useTitulo } from "../../hooks/use-titulo";

function PublicacionDetalle() {
  const { id = "" } = useParams();

  const pedir = useCallback(() => obtenerPublicacion(id), [id]);
  const { datos: publicacion, cargando, error } = useCarga(pedir);
  useTitulo(publicacion?.titulo ?? "Publicación");

  const imagen = publicacion ? urlImagen(publicacion.imagen) : null;

  return (
    <>
      <Link to="/publicaciones" className="d-inline-block mb-3">
        Volver a publicaciones
      </Link>

      <EstadoCarga cargando={cargando} error={error}>
        {publicacion && (
          <>
            <article>
              {imagen && (
                <div className="ratio ratio-21x9 mb-4">
                  <img src={imagen} className="rounded object-fit-cover" alt="" />
                </div>
              )}

              <p className="text-body-secondary mb-1">{publicacion.categoria.nombre}</p>
              <h1>{publicacion.titulo}</h1>

              <p className="text-body-secondary mb-1">
                Por {publicacion.autor.nombre}
                {publicacion.fechaPublicacion && (
                  <>
                    {" · "}
                    <time dateTime={publicacion.fechaPublicacion}>
                      {formatearFecha(publicacion.fechaPublicacion)}
                    </time>
                  </>
                )}
              </p>
              <p className="text-body-secondary">
                Localidades:{" "}
                {publicacion.localidades.map((localidad) => localidad.nombre).join(", ")}
              </p>

              <p className="lead">{publicacion.resumen}</p>
              <div className="texto-con-saltos">{publicacion.contenido}</div>
            </article>

            <SeccionComentarios key={publicacion.id} tipo="publicacion" id={publicacion.id} />
          </>
        )}
      </EstadoCarga>
    </>
  );
}

export default PublicacionDetalle;
