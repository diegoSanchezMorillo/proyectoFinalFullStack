/**
 * FiltrosPublicaciones.tsx
 * Desplegables para filtrar las publicaciones por categoría y por localidad.
 * No pide datos: recibe las opciones y avisa de qué filtro cambia y a qué valor.
 */

import type { Categoria, Localidad } from "../tipos/publicacion";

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
        <label htmlFor="filtro-categoria" className="form-label">
          Categoría
        </label>
        <select
          id="filtro-categoria"
          className="form-select"
          value={categoria}
          onChange={(evento) => alCambiar("categoria", evento.target.value)}
        >
          <option value="">Todas las categorías</option>
          {categorias.map((opcion) => (
            <option key={opcion.id} value={opcion.id}>
              {opcion.nombre}
            </option>
          ))}
        </select>
      </div>

      <div className="col-12 col-md-6">
        <label htmlFor="filtro-localidad" className="form-label">
          Localidad
        </label>
        <select
          id="filtro-localidad"
          className="form-select"
          value={localidad}
          onChange={(evento) => alCambiar("localidad", evento.target.value)}
        >
          <option value="">Todas las localidades</option>
          {localidades.map((opcion) => (
            <option key={opcion.id} value={opcion.id}>
              {opcion.nombre}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}

export default FiltrosPublicaciones;
