/**
 * comentarios.servicio.ts
 * Llamadas a la API de comentarios.
 */

import { COMENTARIOS_POR_PAGINA } from "../config/constantes";
import type { Listado, Respuesta } from "../tipos/api";
import type { Comentario, ComentarioPropio, TipoContenido } from "../tipos/comentario";
import { peticion } from "./cliente-api";

// El contenido al que pertenece un comentario: una publicación o una convocatoria.
type Contenido = { tipo: TipoContenido; id: number };

// La API pide publicacionId o convocatoriaId, según el tipo.
function idDeContenido(contenido: Contenido) {
  return contenido.tipo === "publicacion"
    ? { publicacionId: contenido.id }
    : { convocatoriaId: contenido.id };
}

/**
 * Pide una página de los comentarios aprobados de un contenido, el más antiguo primero.
 * @throws ErrorApi 404 si el contenido no existe o no se puede ver.
 */
export async function listarComentarios(contenido: Contenido, pagina: number) {
  return peticion<Listado<Comentario>>("/comentarios", {
    parametros: { ...idDeContenido(contenido), pagina, limite: COMENTARIOS_POR_PAGINA },
  });
}

/**
 * Escribe un comentario. Queda pendiente de revisión hasta que un moderador lo aprueba.
 * @throws ErrorApi 409 si la convocatoria está cerrada y 429 si se supera el límite por hora.
 */
export async function crearComentario(contenido: Contenido, texto: string) {
  const respuesta = await peticion<Respuesta<Comentario>>("/comentarios", {
    metodo: "POST",
    cuerpo: { contenido: texto, ...idDeContenido(contenido) },
  });

  return respuesta.datos;
}

/**
 * Cambia el texto de un comentario propio. Vuelve a quedar pendiente de revisión.
 * @throws ErrorApi 403 si no es suyo y 409 si la convocatoria está cerrada.
 */
export async function editarComentario(id: number, texto: string) {
  const respuesta = await peticion<Respuesta<Comentario>>(`/comentarios/${id}`, {
    metodo: "PATCH",
    cuerpo: { contenido: texto },
  });

  return respuesta.datos;
}

/**
 * Borra un comentario propio.
 * @throws ErrorApi 403 si no es suyo.
 */
export async function borrarComentario(id: number) {
  await peticion<void>(`/comentarios/${id}`, { metodo: "DELETE" });
}

/** Pide una página de los comentarios propios, en cualquier estado, el más reciente primero. */
export async function listarMisComentarios(pagina: number) {
  return peticion<Listado<ComentarioPropio>>("/comentarios/mios", {
    parametros: { pagina, limite: COMENTARIOS_POR_PAGINA },
  });
}
