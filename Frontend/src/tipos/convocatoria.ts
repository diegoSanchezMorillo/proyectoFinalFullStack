/**
 * convocatoria.ts
 * Tipos de las convocatorias (ayudas, subvenciones y cursos).
 */

import type { Categoria, Localidad } from "./publicacion";

export type TipoConvocatoria = "AYUDA" | "SUBVENCION" | "CURSO";

export type EstadoConvocatoria = "PROXIMA" | "ABIERTA" | "CERRADA";

// El listado y el detalle devuelven los mismos campos. El estado lo calcula la API con las fechas.
export type Convocatoria = {
  id: number;
  titulo: string;
  slug: string;
  descripcion: string;
  tipo: TipoConvocatoria;
  organismo: string;
  enlace: string | null;
  fechaInicio: string;
  fechaLimite: string;
  estado: EstadoConvocatoria;
  autor: { id: number; nombre: string };
  categoria: Categoria;
  localidades: Localidad[];
};
