/**
 * validar-imagen.test.ts
 * Pruebas de la comprobación de imágenes antes de subirlas.
 */

import { describe, expect, it } from "vitest";

import { TAMANO_MAXIMO_IMAGEN } from "../../config/constantes";
import { errorDeImagen } from "../../utilidades/validar-imagen";

describe("errorDeImagen", () => {
  it("acepta una imagen JPG, PNG o WEBP de tamaño normal", () => {
    for (const tipo of ["image/jpeg", "image/png", "image/webp"]) {
      expect(errorDeImagen(new File(["x"], "foto", { type: tipo }))).toBeNull();
    }
  });

  it("rechaza un fichero que no es una imagen admitida", () => {
    const pdf = new File(["x"], "documento.pdf", { type: "application/pdf" });

    expect(errorDeImagen(pdf)).toBe("Solo se admiten imágenes JPG, PNG o WEBP");
  });

  it("rechaza una imagen que pesa más del máximo", () => {
    const grande = new File([new Uint8Array(TAMANO_MAXIMO_IMAGEN + 1)], "grande.png", {
      type: "image/png",
    });

    expect(errorDeImagen(grande)).toBe("La imagen no puede pesar más de 2 MB");
  });
});
