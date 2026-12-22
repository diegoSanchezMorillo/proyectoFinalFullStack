/**
 * FiltrosConvocatorias.tsx
 * Desplegables para filtrar las convocatorias por tipo, estado, categoría y localidad.
 * No pide datos: recibe las opciones y avisa de qué filtro cambia y a qué valor.
 */

import { ETIQUETAS_ESTADO, ETIQUETAS_TIPO } from "../config/constantes";
import type { Categoria, Localidad } from "../tipos/publicacion";
import SelectFiltro from "./SelectFiltro";

export type NombreFiltroConvocatoria = "tipo" | "estado" | "categoria" | "localidad";

type Props = {
  categorias: Categoria[];
  localidades: Localidad[];
  valores: Record<NombreFiltroConvocatoria, string>;
  alCambiar: (filtro: NombreFiltroConvocatoria, valor: string) => void;
};

// Las opciones de tipo y de estado salen de las etiquetas: se calculan una sola vez.
const opcionesTipo = Object.entries(ETIQUETAS_TIPO).map(([id, nombre]) => ({ id, nombre }));
const opcionesEstado = Object.entries(ETIQUETAS_ESTADO).map(([id, nombre]) => ({ id, nombre }));

function FiltrosConvocatorias({ categorias, localidades, valores, alCambiar }: Props) {
  return (
    <div className="row g-3 mb-4">
      <div className="col-12 col-sm-6 col-lg-3">
        <SelectFiltro
          id="filtro-tipo"
          etiqueta="Tipo"
          textoTodas="Todos los tipos"
          opciones={opcionesTipo}
          valor={valores.tipo}
          alCambiar={(valor) => alCambiar("tipo", valor)}
        />
      </div>

      <div className="col-12 col-sm-6 col-lg-3">
        <SelectFiltro
          id="filtro-estado"
          etiqueta="Estado"
          textoTodas="Todos los estados"
          opciones={opcionesEstado}
          valor={valores.estado}
          alCambiar={(valor) => alCambiar("estado", valor)}
        />
      </div>

      <div className="col-12 col-sm-6 col-lg-3">
        <SelectFiltro
          id="filtro-categoria"
          etiqueta="Categoría"
          textoTodas="Todas las categorías"
          opciones={categorias}
          valor={valores.categoria}
          alCambiar={(valor) => alCambiar("categoria", valor)}
        />
      </div>

      <div className="col-12 col-sm-6 col-lg-3">
        <SelectFiltro
          id="filtro-localidad"
          etiqueta="Localidad"
          textoTodas="Todas las localidades"
          opciones={localidades}
          valor={valores.localidad}
          alCambiar={(valor) => alCambiar("localidad", valor)}
        />
      </div>
    </div>
  );
}

export default FiltrosConvocatorias;
