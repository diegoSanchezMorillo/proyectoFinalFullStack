/**
 * FormularioNombre.tsx
 * Formulario de una sola línea para escribir el nombre de un elemento de un catálogo: sirve para
 * añadir uno nuevo y para renombrar uno existente. Valida el nombre y enseña los errores de la
 * API (nombre repetido, por ejemplo) junto al campo.
 */

import { esquemaCatalogo } from "../esquemas/catalogo.esquema";
import { useFormulario } from "../hooks/use-formulario";

type Props = {
  id: string;
  etiqueta: string;
  ocultarEtiqueta?: boolean;
  valorInicial?: string;
  textoBoton: string;
  alGuardar: (nombre: string) => Promise<void>;
  alCancelar?: () => void;
};

function FormularioNombre({
  id,
  etiqueta,
  ocultarEtiqueta = false,
  valorInicial = "",
  textoBoton,
  alGuardar,
  alCancelar,
}: Props) {
  const { valores, errores, errorGeneral, enviando, alCambiar, alEnviar } = useFormulario(
    esquemaCatalogo,
    { nombre: valorInicial },
    (datos) => alGuardar(datos.nombre),
  );

  return (
    <form onSubmit={alEnviar} noValidate>
      {/* En una fila de la tabla la etiqueta no se ve, pero la leen los lectores de pantalla. */}
      <label htmlFor={id} className={ocultarEtiqueta ? "visually-hidden" : "form-label"}>
        {etiqueta}
      </label>
      <div className="d-flex flex-wrap gap-2">
        <div className="flex-grow-1">
          <input
            id={id}
            name="nombre"
            value={valores.nombre}
            onChange={alCambiar}
            className={errores.nombre ? "form-control is-invalid" : "form-control"}
            aria-invalid={errores.nombre ? true : undefined}
          />
        </div>
        <button type="submit" className="btn btn-primary" disabled={enviando}>
          {enviando ? "Guardando..." : textoBoton}
        </button>
        {alCancelar && (
          <button type="button" className="btn btn-outline-secondary" onClick={alCancelar}>
            Cancelar
          </button>
        )}
      </div>
      {errores.nombre && <div className="text-danger small mt-1">{errores.nombre}</div>}
      {errorGeneral && (
        <div className="alert alert-danger py-1 px-2 small mt-2" role="alert">
          {errorGeneral}
        </div>
      )}
    </form>
  );
}

export default FormularioNombre;
