/**
 * comentario.ts
 * Tipos de los comentarios de publicaciones y convocatorias.
 */

export type EstadoComentario = "PENDIENTE" | "APROBADO" | "RECHAZADO";

// A qué clase de contenido pertenece un comentario.
export type TipoContenido = "publicacion" | "convocatoria";

// Comentario tal como llega en el listado público de un contenido.
export type Comentario = {
  id: number;
  contenido: string;
  estado: EstadoComentario;
  creadoEn: string;
  autor: { id: number; nombre: string };
};

// Comentario propio: además dice a qué contenido pertenece (uno de los dos viene vacío).
export type ComentarioPropio = Comentario & {
  publicacion: { id: number; titulo: string } | null;
  convocatoria: { id: number; titulo: string } | null;
};
