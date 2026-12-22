/**
 * simular-api.ts
 * Simula con un fetch falso la API de un listado público: devuelve los elementos dados y,
 * para los desplegables, una categoría y una localidad.
 */

import type { Mock } from "vitest";

import { respuestaFalsa } from "./respuesta-falsa";

export function simularApi(
  fetchFalso: Mock,
  elementos: unknown[],
  limite: number,
  total = elementos.length,
) {
  fetchFalso.mockImplementation(async (url: string) => {
    if (url.includes("/categorias")) {
      return respuestaFalsa(200, {
        datos: [{ id: 16, nombre: "Comercio local", slug: "comercio-local" }],
        meta: { pagina: 1, limite: 100, total: 1 },
      });
    }

    if (url.includes("/localidades")) {
      return respuestaFalsa(200, {
        datos: [{ id: 21, nombre: "Estepa" }],
        meta: { pagina: 1, limite: 100, total: 1 },
      });
    }

    return respuestaFalsa(200, { datos: elementos, meta: { pagina: 1, limite, total } });
  });
}
