/**
 * ComentariosGestion.tsx
 * Moderación de comentarios: lista los pendientes, aprobados o rechazados (el estado y la
 * página viven en la URL) y deja aprobar, rechazar y, al ADMIN, borrar.
 */

import { useCallback } from "react";

import EstadoCarga from "../../componentes/EstadoCarga";
import FilaComentarioGestion from "../../componentes/FilaComentarioGestion";
import FiltroEstadoComentario, {
  ESTADOS_COMENTARIO,
} from "../../componentes/FiltroEstadoComentario";
import Paginacion from "../../componentes/Paginacion";
import TablaGestion from "../../componentes/TablaGestion";
import { useSesion } from "../../contextos/contexto-sesion";
import { useCarga } from "../../hooks/use-carga";
import { useFiltrosUrl } from "../../hooks/use-filtros-url";
import { listarModeracion } from "../../servicios/comentarios-gestion.servicio";
import type { EstadoComentario } from "../../tipos/comentario";
import { despuesDeBorrar } from "../../utilidades/despues-de-borrar";
import { contarPaginas } from "../../utilidades/contar-paginas";

const COLUMNAS = ["Comentario", "Estado", "Acciones"];

// Qué se dice cuando no hay comentarios en cada estado.
const MENSAJES_VACIO: Record<EstadoComentario, string> = {
  PENDIENTE: "No hay comentarios pendientes de revisión.",
  APROBADO: "No hay comentarios aprobados.",
  RECHAZADO: "No hay comentarios rechazados.",
};

function ComentariosGestion() {
  const { usuario } = useSesion();
  const { pagina, leerFiltro, cambiarFiltro, cambiarPagina } = useFiltrosUrl();

  // Un estado que no sea uno de los tres (escrito a mano en la URL) cuenta como pendiente.
  const estado =
    ESTADOS_COMENTARIO.find((opcion) => opcion === leerFiltro("estado")) ?? "PENDIENTE";

  const pedir = useCallback(() => listarModeracion(estado, pagina), [estado, pagina]);
  const { datos, cargando, error, recargar } = useCarga(pedir);

  const comentarios = datos?.datos ?? [];
  const totalPaginas = contarPaginas(datos?.meta);
  const esAdmin = usuario?.rol === "ADMIN";

  return (
    <>
      <h2 className="h4 mb-2">Comentarios</h2>
      <p className="text-body-secondary">
        Un comentario aprobado se ve en la web y uno rechazado no.{" "}
        {esAdmin ? "Como ADMIN puedes borrarlos." : "Solo un ADMIN puede borrarlos."}
      </p>

      <FiltroEstadoComentario
        estado={estado}
        alCambiar={(nuevo) => cambiarFiltro("estado", nuevo)}
      />

      <EstadoCarga
        cargando={cargando}
        error={error}
        vacio={comentarios.length === 0}
        mensajeVacio={MENSAJES_VACIO[estado]}
      >
        <TablaGestion columnas={COLUMNAS}>
          {comentarios.map((comentario) => (
            <FilaComentarioGestion
              key={comentario.id}
              comentario={comentario}
              puedeBorrar={esAdmin}
              alCambiar={() => despuesDeBorrar(comentarios.length, pagina, cambiarPagina, recargar)}
            />
          ))}
        </TablaGestion>
        <Paginacion pagina={pagina} totalPaginas={totalPaginas} alCambiar={cambiarPagina} />
      </EstadoCarga>
    </>
  );
}

export default ComentariosGestion;
