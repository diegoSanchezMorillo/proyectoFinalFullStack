/**
 * destino-comentario.ts
 * A qué contenido pertenece un comentario: la ruta de su página y su título.
 */

import type { ComentarioPropio } from "../tipos/comentario";

/**
 * Un comentario cuelga de una publicación o de una convocatoria (la otra viene vacía).
 * @returns La ruta y el título del contenido, o null si no se sabe.
 */
export function destinoDeComentario(comentario: ComentarioPropio) {
  if (comentario.publicacion) {
    return {
      ruta: `/publicaciones/${comentario.publicacion.id}`,
      titulo: comentario.publicacion.titulo,
    };
  }
  if (comentario.convocatoria) {
    return {
      ruta: `/convocatorias/${comentario.convocatoria.id}`,
      titulo: comentario.convocatoria.titulo,
    };
  }
  return null;
}
