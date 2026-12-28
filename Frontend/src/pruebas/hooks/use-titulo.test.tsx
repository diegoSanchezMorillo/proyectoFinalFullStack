/**
 * use-titulo.test.tsx
 * Pruebas del hook que pone el título de la pestaña del navegador.
 */

import { renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";

import { useTitulo } from "../../hooks/use-titulo";

describe("useTitulo", () => {
  it("pone el título con el nombre de la aplicación", () => {
    renderHook(() => useTitulo("Publicaciones"));

    expect(document.title).toBe("Publicaciones | Conexión Rural");
  });

  it("sin título deja solo el nombre de la aplicación", () => {
    renderHook(() => useTitulo(""));

    expect(document.title).toBe("Conexión Rural");
  });

  it("cambia el título cuando cambia el texto", () => {
    const { rerender } = renderHook(({ titulo }) => useTitulo(titulo), {
      initialProps: { titulo: "Cargando" },
    });

    rerender({ titulo: "Curso de móvil" });

    expect(document.title).toBe("Curso de móvil | Conexión Rural");
  });
});
