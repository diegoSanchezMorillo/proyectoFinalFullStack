/**
 * localidades.servicio.ts
 * Llamadas a la API de localidades.
 */

import { LIMITE_DESPLEGABLE } from "../config/constantes";
import type { Listado } from "../tipos/api";
import type { Localidad } from "../tipos/publicacion";
import { peticion } from "./cliente-api";

/** Pide las localidades para rellenar un desplegable. */
export async function listarLocalidades() {
  const respuesta = await peticion<Listado<Localidad>>("/localidades", {
    parametros: { limite: LIMITE_DESPLEGABLE },
  });

  return respuesta.datos;
}
