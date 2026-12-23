/**
 * PublicacionEditar.tsx
 * Página con el formulario para editar una publicación en cualquier estado. El id sale de la
 * URL (/panel/publicaciones/:id). Un EDITOR solo puede abrir las suyas: la API responde 403.
 */

import { useCallback } from "react";
import { Link, useParams } from "react-router";

import EstadoCarga from "../../componentes/EstadoCarga";
import CambioEstadoPublicacion from "../../componentes/CambioEstadoPublicacion";
import FormularioPublicacion, {
  type ValoresPublicacion,
} from "../../componentes/FormularioPublicacion";
import SubidaImagen from "../../componentes/SubidaImagen";
import type { DatosPublicacion } from "../../esquemas/publicacion.esquema";
import { useCarga } from "../../hooks/use-carga";
import {
  editarPublicacion,
  obtenerPublicacionGestion,
  subirImagenPublicacion,
} from "../../servicios/publicaciones-gestion.servicio";
import type { PublicacionGestionDetalle } from "../../tipos/publicacion";

// Los datos de la publicación como los necesita el formulario.
function valoresDe(publicacion: PublicacionGestionDetalle): ValoresPublicacion {
  return {
    titulo: publicacion.titulo,
    resumen: publicacion.resumen,
    contenido: publicacion.contenido,
    categoriaId: String(publicacion.categoria.id),
    localidades: publicacion.localidades.map((localidad) => localidad.id),
  };
}

function PublicacionEditar() {
  const { id = "" } = useParams();

  const pedir = useCallback(() => obtenerPublicacionGestion(id), [id]);
  const { datos: publicacion, cargando, error } = useCarga(pedir);

  async function guardar(datos: DatosPublicacion) {
    await editarPublicacion(Number(id), datos);
  }

  async function subirImagen(fichero: File) {
    const actualizada = await subirImagenPublicacion(Number(id), fichero);
    return actualizada.imagen;
  }

  return (
    <>
      <Link to="/panel/publicaciones" className="d-inline-block mb-3">
        Volver a publicaciones
      </Link>

      <EstadoCarga cargando={cargando} error={error}>
        {publicacion && (
          <>
            <h2 className="h4 mb-4">Editar publicación</h2>

            <SubidaImagen imagenActual={publicacion.imagen} alSubir={subirImagen} />

            <CambioEstadoPublicacion
              id={Number(id)}
              estadoInicial={publicacion.estado}
              fechaInicial={publicacion.fechaPublicacion}
            />

            <FormularioPublicacion
              valoresIniciales={valoresDe(publicacion)}
              textoBoton="Guardar cambios"
              alGuardar={guardar}
            />
          </>
        )}
      </EstadoCarga>
    </>
  );
}

export default PublicacionEditar;
