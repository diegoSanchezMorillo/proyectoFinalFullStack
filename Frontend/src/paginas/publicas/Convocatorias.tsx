/**
 * Convocatorias.tsx
 * Listado público de convocatorias con filtros por tipo, estado, categoría y localidad, y
 * paginación. La página y los filtros viven en la URL, igual que en las publicaciones.
 */

import { useCallback } from "react";

import EstadoCarga from "../../componentes/EstadoCarga";
import FiltrosConvocatorias from "../../componentes/FiltrosConvocatorias";
import Paginacion from "../../componentes/Paginacion";
import TarjetaConvocatoria from "../../componentes/TarjetaConvocatoria";
import { useCarga } from "../../hooks/use-carga";
import { useFiltrosUrl } from "../../hooks/use-filtros-url";
import { listarCategorias } from "../../servicios/categorias.servicio";
import { listarConvocatorias } from "../../servicios/convocatorias.servicio";
import { listarLocalidades } from "../../servicios/localidades.servicio";
import { contarPaginas } from "../../utilidades/contar-paginas";
import { useTitulo } from "../../hooks/use-titulo";

function Convocatorias() {
  useTitulo("Convocatorias");
  // 1. Página y filtros salen de la URL.
  const { pagina, leerFiltro, cambiarFiltro, cambiarPagina } = useFiltrosUrl();
  const tipo = leerFiltro("tipo");
  const estado = leerFiltro("estado");
  const categoria = leerFiltro("categoria");
  const localidad = leerFiltro("localidad");

  // 2. Las convocatorias se vuelven a pedir cuando cambia la página o un filtro.
  const pedirConvocatorias = useCallback(
    () => listarConvocatorias({ pagina, tipo, estado, categoria, localidad }),
    [pagina, tipo, estado, categoria, localidad],
  );
  const { datos, cargando, error } = useCarga(pedirConvocatorias);

  // 3. Las opciones de los desplegables. Si fallan, el listado funciona igual sin filtros.
  const { datos: categorias } = useCarga(listarCategorias);
  const { datos: localidades } = useCarga(listarLocalidades);

  const totalPaginas = contarPaginas(datos?.meta);

  return (
    <>
      <h1 className="mb-4">Convocatorias</h1>

      <FiltrosConvocatorias
        categorias={categorias ?? []}
        localidades={localidades ?? []}
        valores={{ tipo, estado, categoria, localidad }}
        alCambiar={cambiarFiltro}
      />

      <EstadoCarga
        cargando={cargando}
        error={error}
        vacio={datos?.datos.length === 0}
        mensajeVacio="No hay convocatorias con estos filtros."
      >
        <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
          {datos?.datos.map((convocatoria) => (
            <div className="col" key={convocatoria.id}>
              <TarjetaConvocatoria convocatoria={convocatoria} />
            </div>
          ))}
        </div>
        <Paginacion pagina={pagina} totalPaginas={totalPaginas} alCambiar={cambiarPagina} />
      </EstadoCarga>
    </>
  );
}

export default Convocatorias;
