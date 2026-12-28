/**
 * ConvocatoriaNueva.tsx
 * Página con el formulario para crear una convocatoria. Al guardar, se vuelve al listado.
 */

import { Link, useNavigate } from "react-router";

import FormularioConvocatoria from "../../componentes/FormularioConvocatoria";
import type { DatosConvocatoria } from "../../esquemas/convocatoria.esquema";
import { crearConvocatoria } from "../../servicios/convocatorias-gestion.servicio";

function ConvocatoriaNueva() {
  const navegar = useNavigate();

  async function crear(datos: DatosConvocatoria) {
    await crearConvocatoria(datos);
    navegar("/panel/convocatorias");
  }

  return (
    <>
      <Link to="/panel/convocatorias" className="d-inline-block mb-3">
        Volver a convocatorias
      </Link>

      <h2 className="h4 mb-4">Nueva convocatoria</h2>

      <FormularioConvocatoria textoBoton="Crear convocatoria" alGuardar={crear} />
    </>
  );
}

export default ConvocatoriaNueva;
