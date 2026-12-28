/**
 * catalogo.esquema.ts
 * Regla de validación del nombre de una categoría o de una localidad (la misma que aplica la
 * API). Sirve para crear y para renombrar.
 */

import { z } from "zod";

export const esquemaCatalogo = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre no puede pasar de 100 caracteres"),
});
