/**
 * PublicacionesGestion.tsx
 * Listado de gestión de publicaciones, en cualquier estado: el EDITOR ve las suyas y el ADMIN
 * todas. Filtra por estado y pagina; los dos viven en la URL (?estado=BORRADOR&pagina=2).
 */

import { useCallback } from "react";
import { Link } from "react-router";

import EstadoCarga from "../../componentes/EstadoCarga";
import FilaPublicacionGestion from "../../componentes/FilaPublicacionGestion";
import Paginacion from "../../componentes/Paginacion";
import SelectFiltro from "../../componentes/SelectFiltro";
import TablaGestion from "../../componentes/TablaGestion";
import { ETIQUETAS_ESTADO_PUBLICACION } from "../../config/constantes";
import { useSesion } from "../../contextos/contexto-sesion";
import { useCarga } from "../../hooks/use-carga";
import { useFiltrosUrl } from "../../hooks/use-filtros-url";
import { listarPublicacionesGestion } from "../../servicios/publicaciones-gestion.servicio";
import { despuesDeBorrar } from "../../utilidades/despues-de-borrar";
import { contarPaginas } from "../../utilidades/contar-paginas";

const COLUMNAS = ["Título", "Estado", "Fecha", "Acciones"];

// Las opciones del desplegable de estado salen de las etiquetas.
const opcionesEstado = Object.entries(ETIQUETAS_ESTADO_PUBLICACION).map(([id, nombre]) => ({
  id,
  nombre,
}));

function PublicacionesGestion() {
  const { usuario } = useSesion();
  const { pagina, leerFiltro, cambiarFiltro, cambiarPagina } = useFiltrosUrl();
  const estado = leerFiltro("estado");

  const pedir = useCallback(() => listarPublicacionesGestion({ pagina, estado }), [pagina, estado]);
  const { datos, cargando, error, recargar } = useCarga(pedir);

  const publicaciones = datos?.datos ?? [];
  const totalPaginas = contarPaginas(datos?.meta);
  const esAdmin = usuario?.rol === "ADMIN";

  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-2">
        <h2 className="h4 mb-0">Publicaciones</h2>
        <Link to="/panel/publicaciones/nueva" className="btn btn-primary">
          Nueva publicación
        </Link>
      </div>
      <p className="text-body-secondary">
        {esAdmin ? "Todas las publicaciones." : "Tus publicaciones."}
      </p>

      <div className="row mb-4">
        <div className="col-12 col-sm-6 col-lg-4">
          <SelectFiltro
            id="filtro-estado"
            etiqueta="Estado"
            textoTodas="Todos los estados"
            opciones={opcionesEstado}
            valor={estado}
            alCambiar={(valor) => cambiarFiltro("estado", valor)}
          />
        </div>
      </div>

      <EstadoCarga
        cargando={cargando}
        error={error}
        vacio={publicaciones.length === 0}
        mensajeVacio={
          estado ? "No hay publicaciones con este estado." : "Todavía no hay publicaciones."
        }
      >
        <TablaGestion columnas={COLUMNAS}>
          {publicaciones.map((publicacion) => (
            <FilaPublicacionGestion
              key={publicacion.id}
              publicacion={publicacion}
              puedeBorrar={esAdmin}
              alBorrar={() =>
                despuesDeBorrar(publicaciones.length, pagina, cambiarPagina, recargar)
              }
            />
          ))}
        </TablaGestion>
        <Paginacion pagina={pagina} totalPaginas={totalPaginas} alCambiar={cambiarPagina} />
      </EstadoCarga>
    </>
  );
}

export default PublicacionesGestion;
