/**
 * ConvocatoriasGestion.tsx
 * Listado de gestión de convocatorias, de todos los autores y en cualquier estado. Filtra por
 * tipo, estado, categoría y localidad, y pagina; todo vive en la URL. Editar y borrar se
 * ofrecen según el rol, y la API lo vuelve a comprobar.
 */

import { useCallback } from "react";
import { Link } from "react-router";

import EstadoCarga from "../../componentes/EstadoCarga";
import FilaConvocatoriaGestion from "../../componentes/FilaConvocatoriaGestion";
import FiltrosConvocatorias from "../../componentes/FiltrosConvocatorias";
import Paginacion from "../../componentes/Paginacion";
import TablaGestion from "../../componentes/TablaGestion";
import { ELEMENTOS_POR_PAGINA_GESTION } from "../../config/constantes";
import { useSesion } from "../../contextos/contexto-sesion";
import { useCarga } from "../../hooks/use-carga";
import { useFiltrosUrl } from "../../hooks/use-filtros-url";
import { listarCategorias } from "../../servicios/categorias.servicio";
import { listarConvocatorias } from "../../servicios/convocatorias.servicio";
import { listarLocalidades } from "../../servicios/localidades.servicio";
import { despuesDeBorrar } from "../../utilidades/despues-de-borrar";
import { contarPaginas } from "../../utilidades/contar-paginas";

const COLUMNAS = ["Convocatoria", "Tipo y estado", "Plazo", "Autor", "Acciones"];

function ConvocatoriasGestion() {
  const { usuario } = useSesion();
  const { pagina, leerFiltro, cambiarFiltro, cambiarPagina } = useFiltrosUrl();
  const tipo = leerFiltro("tipo");
  const estado = leerFiltro("estado");
  const categoria = leerFiltro("categoria");
  const localidad = leerFiltro("localidad");

  const pedir = useCallback(
    () =>
      listarConvocatorias({
        pagina,
        limite: ELEMENTOS_POR_PAGINA_GESTION,
        tipo,
        estado,
        categoria,
        localidad,
      }),
    [pagina, tipo, estado, categoria, localidad],
  );
  const { datos, cargando, error, recargar } = useCarga(pedir);

  // Las opciones de los desplegables. Si fallan, el listado funciona igual sin filtros.
  const { datos: categorias } = useCarga(listarCategorias);
  const { datos: localidades } = useCarga(listarLocalidades);

  const convocatorias = datos?.datos ?? [];
  const totalPaginas = contarPaginas(datos?.meta);
  const esAdmin = usuario?.rol === "ADMIN";

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <h2 className="h4 mb-0">Convocatorias</h2>
        <Link to="/panel/convocatorias/nueva" className="btn btn-primary">
          Nueva convocatoria
        </Link>
      </div>
      <p className="text-body-secondary">
        {esAdmin
          ? "Todas las convocatorias. Las cerradas no se pueden editar."
          : "Todas las convocatorias. Solo puedes editar las tuyas, y las cerradas no."}
      </p>

      <FiltrosConvocatorias
        categorias={categorias ?? []}
        localidades={localidades ?? []}
        valores={{ tipo, estado, categoria, localidad }}
        alCambiar={cambiarFiltro}
      />

      <EstadoCarga
        cargando={cargando}
        error={error}
        vacio={convocatorias.length === 0}
        mensajeVacio="No hay convocatorias con estos filtros."
      >
        <TablaGestion columnas={COLUMNAS}>
          {convocatorias.map((convocatoria) => (
            <FilaConvocatoriaGestion
              key={convocatoria.id}
              convocatoria={convocatoria}
              puedeEditar={esAdmin || convocatoria.autor.id === usuario?.id}
              puedeBorrar={esAdmin}
              alBorrar={() =>
                despuesDeBorrar(convocatorias.length, pagina, cambiarPagina, recargar)
              }
            />
          ))}
        </TablaGestion>
        <Paginacion pagina={pagina} totalPaginas={totalPaginas} alCambiar={cambiarPagina} />
      </EstadoCarga>
    </>
  );
}

export default ConvocatoriasGestion;
