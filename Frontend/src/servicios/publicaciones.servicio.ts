/**
 * publicaciones.servicio.ts
 * Llamadas a la API de publicaciones (parte pública).
 */

import { PUBLICACIONES_POR_PAGINA } from "../config/constantes";
import type { Listado, Respuesta } from "../tipos/api";
import type { Publicacion, PublicacionDetalle } from "../tipos/publicacion";
import { peticion } from "./cliente-api";

type Filtros = {
  pagina: number;
  limite?: number;
  categoria?: string;
  localidad?: string;
};

/**
 * Pide una página de publicaciones, con filtros opcionales por categoría y localidad.
 * Si no se indica el límite, se usan las que caben en una página del listado.
 * @returns Las publicaciones y los datos de paginación.
 */
export async function listarPublicaciones(filtros: Filtros) {
  return peticion<Listado<Publicacion>>("/publicaciones", {
    parametros: { limite: PUBLICACIONES_POR_PAGINA, ...filtros },
  });
}

/**
 * Pide una publicación con su contenido.
 * @throws ErrorApi 404 si no existe o no está publicada.
 */
export async function obtenerPublicacion(id: string | number) {
  const respuesta = await peticion<Respuesta<PublicacionDetalle>>(
    `/publicaciones/${encodeURIComponent(id)}`,
  );

  return respuesta.datos;
}
