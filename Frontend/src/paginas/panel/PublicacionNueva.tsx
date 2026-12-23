/**
 * PublicacionNueva.tsx
 * Página con el formulario para crear una publicación. Se crea como borrador y, al guardar, se
 * abre su página de edición, donde se sube la imagen y se publica.
 */

import { Link, useNavigate } from "react-router";

import FormularioPublicacion from "../../componentes/FormularioPublicacion";
import type { DatosPublicacion } from "../../esquemas/publicacion.esquema";
import { crearPublicacion } from "../../servicios/publicaciones-gestion.servicio";

function PublicacionNueva() {
  const navegar = useNavigate();

  async function crear(datos: DatosPublicacion) {
    const creada = await crearPublicacion(datos);
    navegar(`/panel/publicaciones/${creada.id}`);
  }

  return (
    <>
      <Link to="/panel/publicaciones" className="d-inline-block mb-3">
        Volver a publicaciones
      </Link>

      <h2 className="h4 mb-2">Nueva publicación</h2>
      <p className="text-body-secondary">
        Se crea como borrador. La imagen se sube después, al editarla.
      </p>

      <FormularioPublicacion textoBoton="Crear publicación" alGuardar={crear} />
    </>
  );
}

export default PublicacionNueva;
