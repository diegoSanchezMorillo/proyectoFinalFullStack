/**
 * despues-de-borrar.test.ts
 * Pruebas de qué hace un listado paginado después de borrar una fila.
 */

import { describe, expect, it, vi } from "vitest";

import { despuesDeBorrar } from "../../utilidades/despues-de-borrar";

describe("despuesDeBorrar", () => {
  it("vuelve a la página anterior si se borra la única fila de la página", () => {
    const cambiarPagina = vi.fn();
    const recargar = vi.fn();

    despuesDeBorrar(1, 3, cambiarPagina, recargar);

    expect(cambiarPagina).toHaveBeenCalledWith(2);
    expect(recargar).not.toHaveBeenCalled();
  });

  it("recarga la misma página si quedan más filas", () => {
    const cambiarPagina = vi.fn();
    const recargar = vi.fn();

    despuesDeBorrar(5, 3, cambiarPagina, recargar);

    expect(recargar).toHaveBeenCalled();
    expect(cambiarPagina).not.toHaveBeenCalled();
  });

  it("recarga si era la única fila pero ya se está en la primera página", () => {
    const cambiarPagina = vi.fn();
    const recargar = vi.fn();

    despuesDeBorrar(1, 1, cambiarPagina, recargar);

    expect(recargar).toHaveBeenCalled();
    expect(cambiarPagina).not.toHaveBeenCalled();
  });
});
