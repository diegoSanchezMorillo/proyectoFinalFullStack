/**
 * simular-detalle.ts
 * Simula con un fetch falso la API de una página de detalle: devuelve el detalle dado y, para
 * la sección de comentarios, una lista vacía.
 */

import type { Mock } from "vitest";

import { respuestaFalsa } from "./respuesta-falsa";

export function simularDetalle(fetchFalso: Mock, detalle: unknown) {
  fetchFalso.mockImplementation(async (url: string) => {
    if (url.includes("/comentarios")) {
      return respuestaFalsa(200, { datos: [], meta: { pagina: 1, limite: 10, total: 0 } });
    }

    return respuestaFalsa(200, { datos: detalle });
  });
}
