/**
 * publicacion.esquema.ts
 * Reglas de validación del formulario de publicaciones (las mismas que aplica la API).
 * Sirve para crear y para editar.
 */

import { z } from "zod";

import { esquemaCategoriaId, esquemaLocalidades, esquemaTitulo } from "./comunes.esquema";

export const esquemaPublicacion = z.object({
  titulo: esquemaTitulo,
  resumen: z
    .string()
    .trim()
    .min(10, "El resumen debe tener al menos 10 caracteres")
    .max(300, "El resumen no puede pasar de 300 caracteres"),
  contenido: z
    .string()
    .trim()
    .min(20, "El contenido debe tener al menos 20 caracteres")
    .max(10000, "El contenido no puede pasar de 10000 caracteres"),
  categoriaId: esquemaCategoriaId,
  localidades: esquemaLocalidades,
});

export type DatosPublicacion = z.infer<typeof esquemaPublicacion>;
