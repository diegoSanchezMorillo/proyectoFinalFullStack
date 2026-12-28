/**
 * despues-de-borrar.ts
 * Qué hacer con un listado paginado después de borrar una de sus filas.
 */

/**
 * Si era la única fila de la página y hay una anterior, se vuelve a ella (la actual quedaría
 * vacía). En cualquier otro caso se vuelve a pedir la misma página.
 * @param filas Cuántas filas tenía la página antes de borrar.
 */
export function despuesDeBorrar(
  filas: number,
  pagina: number,
  cambiarPagina: (pagina: number) => void,
  recargar: () => void,
) {
  if (filas === 1 && pagina > 1) {
    cambiarPagina(pagina - 1);
    return;
  }
  recargar();
}
