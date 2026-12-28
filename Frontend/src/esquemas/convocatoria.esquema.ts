/**
 * convocatoria.esquema.ts
 * Reglas de validación del formulario de convocatorias (las mismas que aplica la API). Sirve
 * para crear y para editar. Las fechas son días en formato "2027-01-31".
 */

import { z } from "zod";

import { esquemaCategoriaId, esquemaLocalidades, esquemaTitulo } from "./comunes.esquema";

export const esquemaConvocatoria = z
  .object({
    titulo: esquemaTitulo,
    descripcion: z
      .string()
      .trim()
      .min(20, "La descripción debe tener al menos 20 caracteres")
      .max(5000, "La descripción no puede pasar de 5000 caracteres"),
    tipo: z.enum(["AYUDA", "SUBVENCION", "CURSO"], { error: "Elige un tipo" }),
    organismo: z
      .string()
      .trim()
      .min(2, "El organismo debe tener al menos 2 caracteres")
      .max(150, "El organismo no puede pasar de 150 caracteres"),
    // Opcional: vacío se envía como null. Solo http y https, como pide la API.
    enlace: z
      .string()
      .trim()
      .max(255, "El enlace no puede pasar de 255 caracteres")
      .refine(
        (valor) => valor === "" || /^https?:\/\/\S+$/i.test(valor),
        "El enlace tiene que empezar por http:// o https://",
      )
      .transform((valor) => (valor === "" ? null : valor)),
    fechaInicio: z.string().min(1, "Elige la fecha de inicio"),
    fechaLimite: z.string().min(1, "Elige la fecha límite"),
    categoriaId: esquemaCategoriaId,
    localidades: esquemaLocalidades,
  })
  // Las fechas son "2027-01-31": comparadas como texto se ordenan bien. Un solo día es válido.
  .refine((datos) => datos.fechaLimite >= datos.fechaInicio, {
    path: ["fechaLimite"],
    message: "La fecha límite no puede ser anterior a la de inicio",
  });

export type DatosConvocatoria = z.infer<typeof esquemaConvocatoria>;
