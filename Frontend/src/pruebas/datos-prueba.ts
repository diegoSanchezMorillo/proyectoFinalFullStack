/**
 * datos-prueba.ts
 * Datos de ejemplo para los tests. Cada función crea un objeto completo y deja cambiar
 * solo los campos que interesan en ese test.
 */

import type { Convocatoria } from "../tipos/convocatoria";

export function crearConvocatoria(
  id: number,
  titulo: string,
  cambios: Partial<Convocatoria> = {},
): Convocatoria {
  return {
    id,
    titulo,
    slug: `convocatoria-${id}`,
    descripcion: `Descripción de ${titulo}`,
    tipo: "CURSO",
    organismo: "Ayuntamiento de Estepa",
    enlace: null,
    fechaInicio: "2026-12-01T00:00:00.000Z",
    fechaLimite: "2026-12-31T23:59:59.000Z",
    estado: "ABIERTA",
    autor: { id: 1, nombre: "Equipo editorial" },
    categoria: { id: 13, nombre: "Formación digital", slug: "formacion-digital" },
    localidades: [{ id: 21, nombre: "Estepa" }],
    ...cambios,
  };
}
