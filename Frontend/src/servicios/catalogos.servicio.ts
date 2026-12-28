/**
 * catalogos.servicio.ts
 * Llamadas a la API de categorías y de localidades para el panel: listar con paginación, crear,
 * renombrar y borrar. Las dos rutas funcionan igual, así que cada función recibe la ruta. Crear
 * y renombrar piden sesión de EDITOR o ADMIN, y borrar solo de ADMIN.
 */

import { ELEMENTOS_POR_PAGINA_GESTION } from "../config/constantes";
import type { Listado, Respuesta } from "../tipos/api";
import type { ElementoCatalogo, RutaCatalogo } from "../tipos/catalogo";
import { peticion } from "./cliente-api";

/** Pide una página del catálogo, ordenada por nombre. */
export async function listarCatalogo(ruta: RutaCatalogo, pagina: number) {
  return peticion<Listado<ElementoCatalogo>>(ruta, {
    parametros: { pagina, limite: ELEMENTOS_POR_PAGINA_GESTION },
  });
}

/**
 * Añade un elemento al catálogo.
 * @throws ErrorApi 409 si ya existe otro con ese nombre y 422 si el nombre no vale.
 */
export async function crearElemento(ruta: RutaCatalogo, nombre: string) {
  const respuesta = await peticion<Respuesta<ElementoCatalogo>>(ruta, {
    metodo: "POST",
    cuerpo: { nombre },
  });

  return respuesta.datos;
}

/**
 * Cambia el nombre de un elemento.
 * @throws ErrorApi 409 si otro elemento ya se llama así y 404 si ya no existe.
 */
export async function renombrarElemento(ruta: RutaCatalogo, id: number, nombre: string) {
  const respuesta = await peticion<Respuesta<ElementoCatalogo>>(`${ruta}/${id}`, {
    metodo: "PUT",
    cuerpo: { nombre },
  });

  return respuesta.datos;
}

/**
 * Borra un elemento. Solo lo permite la API al ADMIN.
 * @throws ErrorApi 409 si tiene publicaciones o convocatorias y 403 si no es ADMIN.
 */
export async function borrarElemento(ruta: RutaCatalogo, id: number) {
  await peticion<void>(`${ruta}/${id}`, { metodo: "DELETE" });
}
