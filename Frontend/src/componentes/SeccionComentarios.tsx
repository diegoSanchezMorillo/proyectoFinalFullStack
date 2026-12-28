/**
 * SeccionComentarios.tsx
 * Bloque de comentarios de una publicación o una convocatoria: la lista de aprobados con
 * paginación y el formulario para escribir. En una convocatoria cerrada no hay formulario.
 */

import { useCallback, useState } from "react";

import { useCarga } from "../hooks/use-carga";
import { listarComentarios } from "../servicios/comentarios.servicio";
import type { TipoContenido } from "../tipos/comentario";
import EstadoCarga from "./EstadoCarga";
import FormularioComentario from "./FormularioComentario";
import Paginacion from "./Paginacion";
import TarjetaComentario from "./TarjetaComentario";
import { contarPaginas } from "../utilidades/contar-paginas";

type Props = {
  tipo: TipoContenido;
  id: number;
  cerrada?: boolean;
};

function SeccionComentarios({ tipo, id, cerrada = false }: Props) {
  const [pagina, setPagina] = useState(1);

  const pedir = useCallback(() => listarComentarios({ tipo, id }, pagina), [tipo, id, pagina]);
  const { datos, cargando, error } = useCarga(pedir);

  const comentarios = datos?.datos ?? [];
  const totalPaginas = contarPaginas(datos?.meta);

  return (
    <section className="mt-5" aria-labelledby="titulo-comentarios">
      <h2 id="titulo-comentarios" className="h4 mb-3">
        Comentarios
      </h2>

      <EstadoCarga
        cargando={cargando}
        error={error}
        vacio={comentarios.length === 0}
        mensajeVacio="Todavía no hay comentarios."
      >
        {comentarios.map((comentario) => (
          <TarjetaComentario key={comentario.id} comentario={comentario} />
        ))}
        <Paginacion pagina={pagina} totalPaginas={totalPaginas} alCambiar={setPagina} />
      </EstadoCarga>

      <h3 className="h5 mt-4">Escribe un comentario</h3>
      {cerrada ? (
        <div className="alert alert-secondary" role="status">
          La convocatoria está cerrada y ya no admite comentarios.
        </div>
      ) : (
        <FormularioComentario tipo={tipo} id={id} />
      )}
    </section>
  );
}

export default SeccionComentarios;
