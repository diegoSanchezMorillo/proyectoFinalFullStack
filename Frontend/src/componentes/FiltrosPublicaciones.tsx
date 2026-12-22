/**
 * FiltrosPublicaciones.tsx
 * Desplegables para filtrar las publicaciones por categoría y por localidad.
 * No pide datos: recibe las opciones y avisa de qué filtro cambia y a qué valor.
 */

import type { Categoria, Localidad } from "../tipos/publicacion";
import SelectFiltro from "./SelectFiltro";

export type NombreFiltro = "categoria" | "localidad";

type Props = {
  categorias: Categoria[];
  localidades: Localidad[];
  categoria: string;
  localidad: string;
  alCambiar: (filtro: NombreFiltro, valor: string) => void;
};

function FiltrosPublicaciones({ categorias, localidades, categoria, localidad, alCambiar }: Props) {
  return (
    <div className="row g-3 mb-4">
      <div className="col-12 col-md-6">
        <SelectFiltro
          id="filtro-categoria"
          etiqueta="Categoría"
          textoTodas="Todas las categorías"
          opciones={categorias}
          valor={categoria}
          alCambiar={(valor) => alCambiar("categoria", valor)}
        />
      </div>

      <div className="col-12 col-md-6">
        <SelectFiltro
          id="filtro-localidad"
          etiqueta="Localidad"
          textoTodas="Todas las localidades"
          opciones={localidades}
          valor={localidad}
          alCambiar={(valor) => alCambiar("localidad", valor)}
        />
      </div>
    </div>
  );
}

export default FiltrosPublicaciones;
