/**
 * comentario.esquema.ts
 * Regla de validación del texto de un comentario (la misma que aplica la API). Sirve para
 * escribir uno nuevo y para editarlo.
 */

import { z } from "zod";

import { LONGITUD_MAXIMA_COMENTARIO } from "../config/constantes";

export const esquemaComentario = z.object({
  contenido: z
    .string()
    .trim()
    .min(2, "El comentario debe tener al menos 2 caracteres")
    .max(
      LONGITUD_MAXIMA_COMENTARIO,
      `El comentario no puede pasar de ${LONGITUD_MAXIMA_COMENTARIO} caracteres`,
    ),
});

export type DatosComentario = z.infer<typeof esquemaComentario>;
