/**
 * url-imagen.ts
 * Construye la URL completa de una imagen subida a la API.
 */

import { CARPETA_SUBIDAS } from "../config/constantes";
import { entorno } from "../config/entorno";

// La API sirve las imágenes desde su propio origen, fuera de /api/v1.
const origenApi = new URL(entorno.urlApi).origin;

/**
 * @param imagen Ruta relativa que devuelve la API, por ejemplo "publicaciones/foto.png".
 * @returns La URL completa, o null si la publicación no tiene imagen.
 */
export function urlImagen(imagen: string | null) {
  if (!imagen) {
    return null;
  }

  return `${origenApi}/${CARPETA_SUBIDAS}/${imagen}`;
}
