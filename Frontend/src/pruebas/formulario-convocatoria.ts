/**
 * formulario-convocatoria.ts
 * Rellena el formulario de convocatorias como lo haría una persona. Los valores de la
 * categoría (16) y la localidad (Estepa) son los que devuelve la API simulada.
 */

import { fireEvent, screen } from "@testing-library/react";
import type { UserEvent } from "@testing-library/user-event";

export const DATOS_CONVOCATORIA = {
  titulo: "Curso de móvil",
  descripcion: "Curso gratuito para aprender a usar el móvil en el día a día.",
  tipo: "CURSO",
  organismo: "Ayuntamiento de Estepa",
  fechaInicio: "2027-03-01",
  fechaLimite: "2027-03-31",
};

export async function rellenarFormularioConvocatoria(usuario: UserEvent) {
  // El formulario aparece cuando han llegado las categorías y las localidades.
  await usuario.type(await screen.findByLabelText("Título"), DATOS_CONVOCATORIA.titulo);
  await usuario.type(screen.getByLabelText("Descripción"), DATOS_CONVOCATORIA.descripcion);
  await usuario.selectOptions(screen.getByLabelText("Tipo"), DATOS_CONVOCATORIA.tipo);
  await usuario.type(screen.getByLabelText("Organismo"), DATOS_CONVOCATORIA.organismo);
  fireEvent.change(screen.getByLabelText("Fecha de inicio"), {
    target: { value: DATOS_CONVOCATORIA.fechaInicio },
  });
  fireEvent.change(screen.getByLabelText("Fecha límite"), {
    target: { value: DATOS_CONVOCATORIA.fechaLimite },
  });
  await usuario.selectOptions(screen.getByLabelText("Categoría"), "16");
  await usuario.click(screen.getByLabelText("Estepa"));
}
