/**
 * ConvocatoriaEditar.tsx
 * Página con el formulario para editar una convocatoria. El id sale de la URL
 * (/panel/convocatorias/:id). Un EDITOR solo puede editar las suyas (la API responde 403) y
 * una convocatoria cerrada no se edita: se avisa en vez de enseñar el formulario.
 */

import { useCallback } from "react";
import { Link, useParams } from "react-router";

import EstadoCarga from "../../componentes/EstadoCarga";
import FormularioConvocatoria, {
  type ValoresConvocatoria,
} from "../../componentes/FormularioConvocatoria";
import type { DatosConvocatoria } from "../../esquemas/convocatoria.esquema";
import { useCarga } from "../../hooks/use-carga";
import { obtenerConvocatoria } from "../../servicios/convocatorias.servicio";
import { editarConvocatoria } from "../../servicios/convocatorias-gestion.servicio";
import type { Convocatoria } from "../../tipos/convocatoria";

// Las fechas llegan como "2027-01-31T00:00:00.000Z" y el campo de fecha pide "2027-01-31".
const DIAS_EN_FECHA = 10;

// Los datos de la convocatoria como los necesita el formulario.
function valoresDe(convocatoria: Convocatoria): ValoresConvocatoria {
  return {
    titulo: convocatoria.titulo,
    descripcion: convocatoria.descripcion,
    tipo: convocatoria.tipo,
    organismo: convocatoria.organismo,
    enlace: convocatoria.enlace ?? "",
    fechaInicio: convocatoria.fechaInicio.slice(0, DIAS_EN_FECHA),
    fechaLimite: convocatoria.fechaLimite.slice(0, DIAS_EN_FECHA),
    categoriaId: String(convocatoria.categoria.id),
    localidades: convocatoria.localidades.map((localidad) => localidad.id),
  };
}

function ConvocatoriaEditar() {
  const { id = "" } = useParams();

  const pedir = useCallback(() => obtenerConvocatoria(id), [id]);
  const { datos: convocatoria, cargando, error } = useCarga(pedir);

  async function guardar(datos: DatosConvocatoria) {
    await editarConvocatoria(Number(id), datos);
  }

  return (
    <>
      <Link to="/panel/convocatorias" className="d-inline-block mb-3">
        Volver a convocatorias
      </Link>

      <EstadoCarga cargando={cargando} error={error}>
        {convocatoria && (
          <>
            <h2 className="h4 mb-4">Editar convocatoria</h2>

            {convocatoria.estado === "CERRADA" ? (
              <div className="alert alert-warning" role="status">
                Esta convocatoria está cerrada y ya no se puede editar.
              </div>
            ) : (
              <FormularioConvocatoria
                valoresIniciales={valoresDe(convocatoria)}
                textoBoton="Guardar cambios"
                alGuardar={guardar}
              />
            )}
          </>
        )}
      </EstadoCarga>
    </>
  );
}

export default ConvocatoriaEditar;
