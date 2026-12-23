/**
 * publicacion.esquema.ts
 * Reglas de validación del formulario de publicaciones (las mismas que aplica la API).
 * Sirve para crear y para editar.
 */

import { z } from "zod";

export const esquemaPublicacion = z.object({
  titulo: z
    .string()
    .trim()
    .min(5, "El título debe tener al menos 5 caracteres")
    .max(200, "El título no puede pasar de 200 caracteres")
    .regex(/[a-zA-Z0-9]/, "El título debe tener alguna letra o número"),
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
  // El desplegable da un texto; ya validado, se convierte en el número que pide la API.
  categoriaId: z.string().min(1, "Elige una categoría").transform(Number),
  localidades: z.array(z.number()).min(1, "Elige al menos una localidad"),
});

export type DatosPublicacion = z.infer<typeof esquemaPublicacion>;
