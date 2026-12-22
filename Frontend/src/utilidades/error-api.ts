/**
 * error-api.ts
 * Error que representa una respuesta de fallo de la API o un fallo de red.
 */

import type { DetalleError } from "../tipos/api";

export class ErrorApi extends Error {
  estado: number;
  codigo: string;
  detalles?: DetalleError[];

  constructor(estado: number, codigo: string, mensaje: string, detalles?: DetalleError[]) {
    super(mensaje);
    this.estado = estado;
    this.codigo = codigo;
    this.detalles = detalles;
  }
}
