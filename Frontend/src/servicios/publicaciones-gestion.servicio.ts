/**
 * publicaciones-gestion.servicio.ts
 * Llamadas a la API de publicaciones para el panel: listado y detalle en cualquier estado,
 * crear, editar, cambiar la imagen y borrar. Todas piden sesión de EDITOR o ADMIN.
 */

import { ELEMENTOS_POR_PAGINA_GESTION } from "../config/constantes";
import type { DatosPublicacion } from "../esquemas/publicacion.esquema";
import type { Listado, Respuesta } from "../tipos/api";
import type {
  EstadoPublicacion,
  PublicacionGestion,
  PublicacionGestionDetalle,
} from "../tipos/publicacion";
import { peticion } from "./cliente-api";

type Filtros = {
  pagina: number;
  estado?: string;
};

// Lo que se puede cambiar al editar: cualquier campo del formulario, el estado y, al
// programar, la fecha (un día, "2026-12-31").
export type CambiosPublicacion = Partial<DatosPublicacion> & {
  estado?: EstadoPublicacion;
  fechaPublicacion?: string;
};

/** Pide una página de publicaciones en cualquier estado: las propias, o todas si es ADMIN. */
export async function listarPublicacionesGestion(filtros: Filtros) {
  return peticion<Listado<PublicacionGestion>>("/publicaciones/gestion", {
    parametros: { limite: ELEMENTOS_POR_PAGINA_GESTION, ...filtros },
  });
}

/**
 * Pide una publicación con su contenido, en cualquier estado.
 * @throws ErrorApi 404 si no existe y 403 si un EDITOR pide una que no es suya.
 */
export async function obtenerPublicacionGestion(id: string | number) {
  const respuesta = await peticion<Respuesta<PublicacionGestionDetalle>>(
    `/publicaciones/gestion/${encodeURIComponent(id)}`,
  );

  return respuesta.datos;
}

/** Crea una publicación. Siempre nace como borrador, porque aún no tiene imagen. */
export async function crearPublicacion(datos: DatosPublicacion) {
  const respuesta = await peticion<Respuesta<PublicacionGestionDetalle>>("/publicaciones", {
    metodo: "POST",
    cuerpo: datos,
  });

  return respuesta.datos;
}

/**
 * Cambia lo que se indique de una publicación, incluido su estado.
 * @throws ErrorApi 409 si se publica o programa sin imagen y 422 si la fecha no vale.
 */
export async function editarPublicacion(id: number, cambios: CambiosPublicacion) {
  const respuesta = await peticion<Respuesta<PublicacionGestionDetalle>>(`/publicaciones/${id}`, {
    metodo: "PATCH",
    cuerpo: cambios,
  });

  return respuesta.datos;
}

/**
 * Sube o cambia la imagen de una publicación.
 * @throws ErrorApi 422 si pesa más de 2 MB o no es JPG, PNG ni WEBP.
 */
export async function subirImagenPublicacion(id: number, fichero: File) {
  const formulario = new FormData();
  formulario.append("imagen", fichero);

  const respuesta = await peticion<Respuesta<PublicacionGestionDetalle>>(
    `/publicaciones/${id}/imagen`,
    { metodo: "PUT", cuerpo: formulario },
  );

  return respuesta.datos;
}

/** Borra una publicación con sus comentarios. Solo lo permite la API al ADMIN. */
export async function borrarPublicacion(id: number) {
  await peticion<void>(`/publicaciones/${id}`, { metodo: "DELETE" });
}
