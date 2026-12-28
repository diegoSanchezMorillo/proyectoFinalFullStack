/**
 * MisComentarios.tsx
 * Página privada con los comentarios del usuario, en cualquier estado y con el más reciente
 * primero. Desde aquí se pueden editar y borrar. La página vive en la URL (?pagina=2).
 */

import { useCallback } from "react";

import EstadoCarga from "../../componentes/EstadoCarga";
import Paginacion from "../../componentes/Paginacion";
import TarjetaComentarioPropia from "../../componentes/TarjetaComentarioPropia";
import { useCarga } from "../../hooks/use-carga";
import { useFiltrosUrl } from "../../hooks/use-filtros-url";
import { listarMisComentarios } from "../../servicios/comentarios.servicio";
import { despuesDeBorrar } from "../../utilidades/despues-de-borrar";
import { contarPaginas } from "../../utilidades/contar-paginas";
import { useTitulo } from "../../hooks/use-titulo";

function MisComentarios() {
  useTitulo("Mis comentarios");
  const { pagina, cambiarPagina } = useFiltrosUrl();

  const pedir = useCallback(() => listarMisComentarios(pagina), [pagina]);
  const { datos, cargando, error, recargar } = useCarga(pedir);

  const comentarios = datos?.datos ?? [];
  const totalPaginas = contarPaginas(datos?.meta);

  return (
    <>
      <h1 className="mb-2">Mis comentarios</h1>
      <p className="text-body-secondary mb-4">
        Los comentarios nuevos y los editados se publican cuando un moderador los aprueba.
      </p>

      <EstadoCarga
        cargando={cargando}
        error={error}
        vacio={comentarios.length === 0}
        mensajeVacio="Todavía no has escrito ningún comentario."
      >
        {comentarios.map((comentario) => (
          <TarjetaComentarioPropia
            key={comentario.id}
            comentario={comentario}
            alEditar={recargar}
            alBorrar={() => despuesDeBorrar(comentarios.length, pagina, cambiarPagina, recargar)}
          />
        ))}
        <Paginacion pagina={pagina} totalPaginas={totalPaginas} alCambiar={cambiarPagina} />
      </EstadoCarga>
    </>
  );
}

export default MisComentarios;
