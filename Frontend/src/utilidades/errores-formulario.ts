/**
 * errores-formulario.ts
 * Convierte los errores de validación (de zod o de la API) en un objeto { campo: mensaje }.
 */

import type { ZodError } from "zod";

import type { DetalleError } from "../tipos/api";
import { ErrorApi } from "./error-api";

export type ErroresFormulario = Record<string, string>;

// Errores de zod: se queda con el primer mensaje de cada campo.
export function erroresDeZod(error: ZodError): ErroresFormulario {
  const errores: ErroresFormulario = {};

  for (const problema of error.issues) {
    const campo = String(problema.path[0]);
    if (!(campo in errores)) {
      errores[campo] = problema.message;
    }
  }

  return errores;
}

// Errores de la API (un 422 trae una lista de { campo, mensaje }).
export function erroresDeApi(detalles: DetalleError[] = []): ErroresFormulario {
  const errores: ErroresFormulario = {};

  for (const detalle of detalles) {
    if (!(detalle.campo in errores)) {
      errores[detalle.campo] = detalle.mensaje;
    }
  }

  return errores;
}

// Mensaje de un error para enseñarlo al usuario: el de la API, o uno genérico.
export function mensajeDeError(error: unknown): string {
  if (error instanceof ErrorApi) {
    return error.message;
  }
  return "Ha ocurrido un error inesperado";
}
