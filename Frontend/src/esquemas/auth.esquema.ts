/**
 * auth.esquema.ts
 * Reglas de validación de los formularios de login y registro (las mismas que aplica la API).
 */

import { z } from "zod";

const email = z
  .string()
  .trim()
  .min(1, "El email es obligatorio")
  .pipe(z.email("El email no es válido"));

export const esquemaLogin = z.object({
  email,
  contrasena: z.string().min(1, "La contraseña es obligatoria"),
});

export const esquemaRegistro = z.object({
  nombre: z
    .string()
    .trim()
    .min(2, "El nombre debe tener al menos 2 caracteres")
    .max(100, "El nombre no puede pasar de 100 caracteres"),
  email,
  contrasena: z
    .string()
    .min(8, "La contraseña debe tener al menos 8 caracteres")
    .max(72, "La contraseña no puede pasar de 72 caracteres")
    .regex(/[^\p{L}\p{N}]/u, "La contraseña debe tener al menos un carácter especial"),
});

export type DatosLogin = z.infer<typeof esquemaLogin>;
export type DatosRegistro = z.infer<typeof esquemaRegistro>;
