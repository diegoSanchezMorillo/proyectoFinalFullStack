/**
 * catalogo.esquema.test.ts
 * Pruebas de la regla del nombre de una categoría o de una localidad.
 */

import { describe, expect, it } from "vitest";

import { esquemaCatalogo } from "../../esquemas/catalogo.esquema";

// Los mensajes de error de un nombre (vacío si es válido).
function mensajes(nombre: string) {
  const resultado = esquemaCatalogo.safeParse({ nombre });
  return resultado.success ? [] : resultado.error.issues.map((problema) => problema.message);
}

describe("esquemaCatalogo", () => {
  it("quita los espacios de los extremos", () => {
    const resultado = esquemaCatalogo.safeParse({ nombre: "  Estepa  " });

    expect(resultado.data).toEqual({ nombre: "Estepa" });
  });

  it("rechaza un nombre de menos de 2 caracteres", () => {
    expect(mensajes("a")).toEqual(["El nombre debe tener al menos 2 caracteres"]);
    expect(mensajes("   ")).toEqual(["El nombre debe tener al menos 2 caracteres"]);
  });

  it("rechaza un nombre de más de 100 caracteres y acepta uno de 100", () => {
    expect(mensajes("a".repeat(101))).toEqual(["El nombre no puede pasar de 100 caracteres"]);
    expect(mensajes("a".repeat(100))).toEqual([]);
  });
});
