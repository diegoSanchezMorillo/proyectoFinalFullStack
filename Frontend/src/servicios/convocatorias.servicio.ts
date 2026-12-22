/**
 * convocatorias.servicio.ts
 * Llamadas a la API de convocatorias (parte pública).
 */

import { CONVOCATORIAS_POR_PAGINA } from "../config/constantes";
import type { Listado, Respuesta } from "../tipos/api";
import type { Convocatoria } from "../tipos/convocatoria";
import { peticion } from "./cliente-api";

type Filtros = {
  pagina: number;
  tipo?: string;
  categoria?: string;
  localidad?: string;
  estado?: string;
};

/**
 * Pide una página de convocatorias, con filtros opcionales por tipo, categoría, localidad
 * y estado.
 * @returns Las convocatorias y los datos de paginación.
 */
export async function listarConvocatorias(filtros: Filtros) {
  return peticion<Listado<Convocatoria>>("/convocatorias", {
    parametros: { ...filtros, limite: CONVOCATORIAS_POR_PAGINA },
  });
}

/**
 * Pide una convocatoria, esté abierta o cerrada.
 * @throws ErrorApi 404 si no existe.
 */
export async function obtenerConvocatoria(id: string | number) {
  const respuesta = await peticion<Respuesta<Convocatoria>>(
    `/convocatorias/${encodeURIComponent(id)}`,
  );

  return respuesta.datos;
}

/**
 * Pide las convocatorias que cierran en los próximos días, la más urgente primero.
 * @param limite Cuántas se piden.
 */
export async function listarProximasACerrar(limite: number) {
  return peticion<Listado<Convocatoria>>("/convocatorias/proximas-a-cerrar", {
    parametros: { limite },
  });
}
