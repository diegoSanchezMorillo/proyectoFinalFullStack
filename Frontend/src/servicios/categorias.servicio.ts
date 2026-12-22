/**
 * categorias.servicio.ts
 * Llamadas a la API de categorías.
 */

import { LIMITE_DESPLEGABLE } from "../config/constantes";
import type { Listado } from "../tipos/api";
import type { Categoria } from "../tipos/publicacion";
import { peticion } from "./cliente-api";

/** Pide las categorías para rellenar un desplegable. */
export async function listarCategorias() {
  const respuesta = await peticion<Listado<Categoria>>("/categorias", {
    parametros: { limite: LIMITE_DESPLEGABLE },
  });

  return respuesta.datos;
}
