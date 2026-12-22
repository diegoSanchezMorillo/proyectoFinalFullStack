/**
 * api.ts
 * Formas de las respuestas de la API.
 */

export type Meta = {
  pagina: number;
  limite: number;
  total: number;
};

// Respuesta de éxito: { datos, mensaje }.
export type Respuesta<T> = {
  datos: T;
  mensaje?: string;
};

// Respuesta de un listado: { datos: [...], meta }.
export type Listado<T> = {
  datos: T[];
  meta: Meta;
};

// Un fallo de validación de un campo (código 422).
export type DetalleError = {
  campo: string;
  mensaje: string;
};

// Respuesta de error: { error: { codigo, mensaje, detalles? } }.
export type CuerpoError = {
  error: {
    codigo: string;
    mensaje: string;
    detalles?: DetalleError[];
  };
};
