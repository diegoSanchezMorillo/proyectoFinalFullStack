/**
 * convocatorias-gestion.servicio.ts
 * Llamadas a la API de convocatorias para el panel: crear, editar y borrar. Piden sesión de
 * EDITOR o ADMIN. El listado y el detalle son los mismos que los de la parte pública.
 */

import type { DatosConvocatoria } from "../esquemas/convocatoria.esquema";
import type { Respuesta } from "../tipos/api";
import type { Convocatoria } from "../tipos/convocatoria";
import { peticion } from "./cliente-api";

/** Crea una convocatoria. El autor es el usuario con sesión. */
export async function crearConvocatoria(datos: DatosConvocatoria) {
  const respuesta = await peticion<Respuesta<Convocatoria>>("/convocatorias", {
    metodo: "POST",
    cuerpo: datos,
  });

  return respuesta.datos;
}

/**
 * Cambia una convocatoria.
 * @throws ErrorApi 403 si no es suya, 409 si está cerrada y 422 si las fechas no valen.
 */
export async function editarConvocatoria(id: number, datos: DatosConvocatoria) {
  const respuesta = await peticion<Respuesta<Convocatoria>>(`/convocatorias/${id}`, {
    metodo: "PATCH",
    cuerpo: datos,
  });

  return respuesta.datos;
}

/** Borra una convocatoria con sus comentarios. Solo lo permite la API al ADMIN. */
export async function borrarConvocatoria(id: number) {
  await peticion<void>(`/convocatorias/${id}`, { metodo: "DELETE" });
}
