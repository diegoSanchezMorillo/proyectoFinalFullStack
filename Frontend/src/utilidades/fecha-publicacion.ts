/**
 * fecha-publicacion.ts
 * Fechas de las publicaciones: cómo se enseña la fecha según el estado y el primer día en que
 * se puede programar una.
 */

import type { EstadoPublicacion } from "../tipos/publicacion";
import { formatearDia, formatearFecha } from "./formatear-fecha";

// Una programada guarda un día (en UTC) y se enseña como día; una publicada, la fecha local.
export function textoFechaPublicacion(estado: EstadoPublicacion, fecha: string) {
  return estado === "PROGRAMADA" ? formatearDia(fecha) : formatearFecha(fecha);
}

/**
 * La API publica a las 00:00 UTC del día elegido y la fecha tiene que ser futura, así que el
 * primero que vale es mañana, en UTC.
 * @returns El día en formato "2026-12-31".
 */
export function primerDiaProgramable() {
  const manana = new Date();
  manana.setUTCDate(manana.getUTCDate() + 1);
  return manana.toISOString().slice(0, 10);
}
