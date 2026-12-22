/**
 * formatear-fecha.ts
 * Convierte una fecha de la API en un texto legible en español.
 */

const formato = new Intl.DateTimeFormat("es-ES", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

/**
 * @param fecha Fecha ISO de la API, por ejemplo "2026-12-17T17:32:44.138Z".
 * @returns El texto "17 de diciembre de 2026".
 */
export function formatearFecha(fecha: string) {
  return formato.format(new Date(fecha));
}
