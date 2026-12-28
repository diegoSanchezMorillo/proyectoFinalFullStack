/**
 * comunes.esquema.ts
 * Reglas de validación que comparten los formularios de publicaciones y de convocatorias (las
 * mismas que aplica la API).
 */

import { z } from "zod";

export const esquemaTitulo = z
  .string()
  .trim()
  .min(5, "El título debe tener al menos 5 caracteres")
  .max(200, "El título no puede pasar de 200 caracteres")
  .regex(/[a-zA-Z0-9]/, "El título debe tener alguna letra o número");

// El desplegable da un texto; ya validado, se convierte en el número que pide la API.
export const esquemaCategoriaId = z.string().min(1, "Elige una categoría").transform(Number);

export const esquemaLocalidades = z.array(z.number()).min(1, "Elige al menos una localidad");
