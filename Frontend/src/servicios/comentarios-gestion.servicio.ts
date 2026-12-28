/**
 * comentarios-gestion.servicio.ts
 * Llamadas a la API de comentarios para el panel: listar los de moderación y aprobar o
 * rechazar. Piden sesión de EDITOR o ADMIN. Borrar es el mismo que el de los comentarios propios.
 */

import { ELEMENTOS_POR_PAGINA_GESTION } from "../config/constantes";
import type { Listado, Respuesta } from "../tipos/api";
import type { ComentarioModeracion, EstadoComentario, EstadoModeracion } from "../tipos/comentario";
import { peticion } from "./cliente-api";

/** Pide una página de los comentarios en un estado, el que más lleva esperando primero. */
export async function listarModeracion(estado: EstadoComentario, pagina: number) {
  return peticion<Listado<ComentarioModeracion>>("/comentarios/moderacion", {
    parametros: { estado, pagina, limite: ELEMENTOS_POR_PAGINA_GESTION },
  });
}

/**
 * Aprueba o rechaza un comentario. La API apunta quién lo hace y cuándo.
 * @throws ErrorApi 404 si ya no existe.
 */
export async function moderarComentario(id: number, estado: EstadoModeracion) {
  const respuesta = await peticion<Respuesta<ComentarioModeracion>>(`/comentarios/${id}/estado`, {
    metodo: "PATCH",
    cuerpo: { estado },
  });

  return respuesta.datos;
}
