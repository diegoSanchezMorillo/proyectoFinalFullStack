/**
 * validar-imagen.ts
 * Comprueba en el navegador que un fichero es una imagen que la API va a aceptar.
 */

import { TAMANO_MAXIMO_IMAGEN, TAMANO_MAXIMO_IMAGEN_MB, TIPOS_IMAGEN } from "../config/constantes";

/**
 * Es solo una ayuda para avisar antes de enviar: la API vuelve a comprobarlo.
 * @returns El mensaje del problema, o null si el fichero vale.
 */
export function errorDeImagen(fichero: File) {
  if (!TIPOS_IMAGEN.includes(fichero.type)) {
    return "Solo se admiten imágenes JPG, PNG o WEBP";
  }

  if (fichero.size > TAMANO_MAXIMO_IMAGEN) {
    return `La imagen no puede pesar más de ${TAMANO_MAXIMO_IMAGEN_MB} MB`;
  }

  return null;
}
