/**
 * contar-paginas.test.ts
 * Pruebas de cuántas páginas tiene un listado.
 */

import { describe, expect, it } from "vitest";

import { contarPaginas } from "../../utilidades/contar-paginas";

describe("contarPaginas", () => {
  it("devuelve 0 mientras no ha llegado el listado", () => {
    expect(contarPaginas(undefined)).toBe(0);
  });

  it("redondea hacia arriba", () => {
    expect(contarPaginas({ pagina: 1, limite: 10, total: 25 })).toBe(3);
  });

  it("no añade una página de más cuando el total es exacto", () => {
    expect(contarPaginas({ pagina: 1, limite: 10, total: 20 })).toBe(2);
  });

  it("devuelve 0 si no hay elementos", () => {
    expect(contarPaginas({ pagina: 1, limite: 10, total: 0 })).toBe(0);
  });
});
