/**
 * convocatoria.esquema.test.ts
 * Pruebas de las reglas del formulario de convocatorias: conversiones y fechas.
 */

import { describe, expect, it } from "vitest";

import { esquemaConvocatoria } from "../../esquemas/convocatoria.esquema";

const VALORES = {
  titulo: "Curso de móvil",
  descripcion: "Curso gratuito para aprender a usar el móvil en el día a día.",
  tipo: "CURSO",
  organismo: "Ayuntamiento de Estepa",
  enlace: "",
  fechaInicio: "2027-03-01",
  fechaLimite: "2027-03-31",
  categoriaId: "16",
  localidades: [21],
};

// Los mensajes de error de unos valores (vacío si son válidos).
function mensajes(cambios: Record<string, unknown> = {}) {
  const resultado = esquemaConvocatoria.safeParse({ ...VALORES, ...cambios });
  return resultado.success ? [] : resultado.error.issues.map((problema) => problema.message);
}

describe("esquemaConvocatoria", () => {
  it("convierte la categoría a número y el enlace vacío a null", () => {
    const resultado = esquemaConvocatoria.safeParse(VALORES);

    expect(resultado.data).toEqual({ ...VALORES, categoriaId: 16, enlace: null });
  });

  it("acepta un enlace http o https y rechaza cualquier otro", () => {
    expect(mensajes({ enlace: "https://www.estepa.es/cursos" })).toEqual([]);
    expect(mensajes({ enlace: "www.estepa.es" })).toEqual([
      "El enlace tiene que empezar por http:// o https://",
    ]);
  });

  it("rechaza una fecha límite anterior a la de inicio", () => {
    expect(mensajes({ fechaInicio: "2027-03-31", fechaLimite: "2027-03-01" })).toEqual([
      "La fecha límite no puede ser anterior a la de inicio",
    ]);
  });

  it("acepta una convocatoria de un solo día", () => {
    expect(mensajes({ fechaInicio: "2027-03-01", fechaLimite: "2027-03-01" })).toEqual([]);
  });

  it("pide elegir un tipo y al menos una localidad", () => {
    expect(mensajes({ tipo: "", localidades: [] })).toEqual([
      "Elige un tipo",
      "Elige al menos una localidad",
    ]);
  });
});
