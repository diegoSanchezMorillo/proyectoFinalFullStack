/**
 * formatear-fecha.ts
 * Convierte las fechas de la API en textos legibles en español.
 */

const opciones: Intl.DateTimeFormatOptions = { day: "numeric", month: "long", year: "numeric" };

const formatoLocal = new Intl.DateTimeFormat("es-ES", opciones);
const formatoUTC = new Intl.DateTimeFormat("es-ES", { ...opciones, timeZone: "UTC" });

/**
 * Formatea un momento concreto, en la hora del navegador.
 * @param fecha Fecha ISO de la API, por ejemplo "2026-12-17T17:32:44.138Z".
 * @returns El texto "17 de diciembre de 2026".
 */
export function formatearFecha(fecha: string) {
  return formatoLocal.format(new Date(fecha));
}

/**
 * Formatea una fecha que es un día entero (como el plazo de una convocatoria). Se usa UTC
 * porque la API guarda ese día en UTC y, en otra zona horaria, podría salir el día siguiente.
 * @param fecha Fecha ISO de la API, por ejemplo "2026-12-31T23:59:59.000Z".
 * @returns El texto "31 de diciembre de 2026".
 */
export function formatearDia(fecha: string) {
  return formatoUTC.format(new Date(fecha));
}
