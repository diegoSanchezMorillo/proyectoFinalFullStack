/**
 * contar-paginas.ts
 * Cuántas páginas tiene un listado de la API.
 */

import type { Meta } from "../tipos/api";

/**
 * @param meta La meta de un listado, o undefined mientras no ha llegado.
 * @returns El total de páginas (0 mientras no hay datos).
 */
export function contarPaginas(meta: Meta | undefined) {
  return meta ? Math.ceil(meta.total / meta.limite) : 0;
}
