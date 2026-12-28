/**
 * datos-prueba.ts
 * Datos de ejemplo para los tests. Cada función crea un objeto completo y deja cambiar
 * solo los campos que interesan en ese test.
 */

import type { Comentario, ComentarioModeracion, ComentarioPropio } from "../tipos/comentario";
import type { Convocatoria } from "../tipos/convocatoria";
import type { Publicacion, PublicacionGestion } from "../tipos/publicacion";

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

export function crearComentario(
  id: number,
  contenido: string,
  cambios: Partial<Comentario> = {},
): Comentario {
  return {
    id,
    contenido,
    estado: "APROBADO",
    creadoEn: "2026-12-18T10:00:00.000Z",
    autor: { id: 2, nombre: "Vecina de Estepa" },
    ...cambios,
  };
}

export function crearComentarioPropio(
  id: number,
  contenido: string,
  cambios: Partial<ComentarioPropio> = {},
): ComentarioPropio {
  return {
    ...crearComentario(id, contenido, { estado: "PENDIENTE" }),
    publicacion: { id: 18, titulo: "Charla de comercio" },
    convocatoria: null,
    ...cambios,
  };
}

export function crearPublicacionGestion(
  id: number,
  titulo: string,
  cambios: Partial<PublicacionGestion> = {},
): PublicacionGestion {
  return {
    id,
    titulo,
    slug: `publicacion-${id}`,
    resumen: `Resumen de ${titulo}`,
    imagen: null,
    fechaPublicacion: null,
    estado: "BORRADOR",
    autor: { id: 1, nombre: "Equipo editorial" },
    categoria: { id: 16, nombre: "Comercio local", slug: "comercio-local" },
    localidades: [{ id: 21, nombre: "Estepa" }],
    ...cambios,
  };
}

export function crearComentarioModeracion(
  id: number,
  contenido: string,
  cambios: Partial<ComentarioModeracion> = {},
): ComentarioModeracion {
  return {
    ...crearComentarioPropio(id, contenido),
    moderador: null,
    moderadoEn: null,
    ...cambios,
  };
}

export function crearPublicacion(id: number, titulo: string): Publicacion {
  return {
    id,
    titulo,
    slug: `publicacion-${id}`,
    resumen: `Resumen de ${titulo}`,
    imagen: null,
    fechaPublicacion: "2026-12-17T17:32:44.138Z",
    autor: { id: 1, nombre: "Equipo editorial" },
    categoria: { id: 16, nombre: "Comercio local", slug: "comercio-local" },
    localidades: [{ id: 21, nombre: "Estepa" }],
  };
}
