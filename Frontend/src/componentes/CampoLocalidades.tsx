/**
 * CampoLocalidades.tsx
 * Grupo de casillas para elegir una o varias localidades, con su mensaje de error. Recibe las
 * opciones y las elegidas, y avisa con la lista nueva de ids cada vez que se marca o desmarca.
 */

import type { Localidad } from "../tipos/publicacion";

type Props = {
  localidades: Localidad[];
  seleccionadas: number[];
  alCambiar: (ids: number[]) => void;
  error?: string;
};

function CampoLocalidades({ localidades, seleccionadas, alCambiar, error }: Props) {
  // Marca la localidad si no estaba elegida y la desmarca si lo estaba.
  function alternar(id: number) {
    alCambiar(
      seleccionadas.includes(id)
        ? seleccionadas.filter((elegida) => elegida !== id)
        : [...seleccionadas, id],
    );
  }

  return (
    <fieldset className="mb-3">
      <legend className="form-label fs-6">Localidades</legend>
      <div className="row row-cols-2 row-cols-md-3 g-2">
        {localidades.map((localidad) => (
          <div className="col" key={localidad.id}>
            <div className="form-check">
              <input
                id={`localidad-${localidad.id}`}
                type="checkbox"
                className="form-check-input"
                checked={seleccionadas.includes(localidad.id)}
                onChange={() => alternar(localidad.id)}
              />
              <label htmlFor={`localidad-${localidad.id}`} className="form-check-label">
                {localidad.nombre}
              </label>
            </div>
          </div>
        ))}
      </div>
      {error && <div className="text-danger small mt-1">{error}</div>}
    </fieldset>
  );
}

export default CampoLocalidades;
