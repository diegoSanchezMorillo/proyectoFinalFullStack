/**
 * formulario-publicacion.ts
 * Rellena el formulario de publicaciones como lo haría una persona. Los valores de la
 * categoría (16) y la localidad (Estepa) son los que devuelve simularApi.
 */

import { screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

export const DATOS_FORMULARIO = {
  titulo: "Charla de comercio",
  resumen: "Una charla gratuita para vender por internet.",
  contenido: "La asociación organiza una charla para aprender a vender por internet.",
};

export async function rellenarFormulario(usuario: UserEvent) {
  // El formulario aparece cuando han llegado las categorías y las localidades.
  await usuario.type(await screen.findByLabelText("Título"), DATOS_FORMULARIO.titulo);
  await usuario.type(screen.getByLabelText("Resumen"), DATOS_FORMULARIO.resumen);
  await usuario.type(screen.getByLabelText("Contenido"), DATOS_FORMULARIO.contenido);
  await usuario.selectOptions(screen.getByLabelText("Categoría"), "16");
  await usuario.click(screen.getByLabelText("Estepa"));
}
