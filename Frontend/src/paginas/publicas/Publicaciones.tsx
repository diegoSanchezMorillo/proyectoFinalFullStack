/**
 * Publicaciones.tsx
 * Listado público de publicaciones con filtros por categoría y localidad, y paginación.
 * La página y los filtros viven en la URL (?pagina=2&categoria=16): el enlace se puede
 * compartir, el botón "atrás" funciona y al recargar se conservan.
 */

import { useCallback } from "react";

import EstadoCarga from "../../componentes/EstadoCarga";
import FiltrosPublicaciones from "../../componentes/FiltrosPublicaciones";
import Paginacion from "../../componentes/Paginacion";
import TarjetaPublicacion from "../../componentes/TarjetaPublicacion";
import { useCarga } from "../../hooks/use-carga";
import { useFiltrosUrl } from "../../hooks/use-filtros-url";
import { listarCategorias } from "../../servicios/categorias.servicio";
import { listarLocalidades } from "../../servicios/localidades.servicio";
import { listarPublicaciones } from "../../servicios/publicaciones.servicio";
import { contarPaginas } from "../../utilidades/contar-paginas";
import { useTitulo } from "../../hooks/use-titulo";

function Publicaciones() {
  useTitulo("Publicaciones");
  // 1. Página y filtros salen de la URL.
  const { pagina, leerFiltro, cambiarFiltro, cambiarPagina } = useFiltrosUrl();
  const categoria = leerFiltro("categoria");
  const localidad = leerFiltro("localidad");

  // 2. Las publicaciones se vuelven a pedir cuando cambia la página o un filtro.
  const pedirPublicaciones = useCallback(
    () => listarPublicaciones({ pagina, categoria, localidad }),
    [pagina, categoria, localidad],
  );
  const { datos, cargando, error } = useCarga(pedirPublicaciones);

  // 3. Las opciones de los desplegables. Si fallan, el listado funciona igual sin filtros.
  const { datos: categorias } = useCarga(listarCategorias);
  const { datos: localidades } = useCarga(listarLocalidades);

  const totalPaginas = contarPaginas(datos?.meta);

  return (
    <>
      <h1 className="mb-4">Publicaciones</h1>

      <FiltrosPublicaciones
        categorias={categorias ?? []}
        localidades={localidades ?? []}
        categoria={categoria}
        localidad={localidad}
        alCambiar={cambiarFiltro}
      />

      <EstadoCarga
        cargando={cargando}
        error={error}
        vacio={datos?.datos.length === 0}
        mensajeVacio="No hay publicaciones con estos filtros."
      >
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {datos?.datos.map((publicacion) => (
            <div className="col" key={publicacion.id}>
              <TarjetaPublicacion publicacion={publicacion} />
            </div>
          ))}
        </div>
        <Paginacion pagina={pagina} totalPaginas={totalPaginas} alCambiar={cambiarPagina} />
      </EstadoCarga>
    </>
  );
}

export default Publicaciones;
