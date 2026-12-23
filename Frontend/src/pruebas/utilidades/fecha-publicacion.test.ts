/**
 * fecha-publicacion.test.ts
 * Pruebas de las fechas de las publicaciones: cómo se enseñan y cuál es el primer día
 * que se puede programar.
 */

import { afterEach, describe, expect, it, vi } from "vitest";

import { primerDiaProgramable, textoFechaPublicacion } from "../../utilidades/fecha-publicacion";

describe("textoFechaPublicacion", () => {
  it("enseña una programada como día, en UTC", () => {
    expect(textoFechaPublicacion("PROGRAMADA", "2026-12-31T00:00:00.000Z")).toBe(
      "31 de diciembre de 2026",
    );
  });

  it("enseña una publicada con su fecha", () => {
    expect(textoFechaPublicacion("PUBLICADA", "2026-12-17T12:00:00.000Z")).toBe(
      "17 de diciembre de 2026",
    );
  });
});

describe("primerDiaProgramable", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("es mañana en UTC, también a final de año", () => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date("2026-12-31T23:30:00.000Z"));

    expect(primerDiaProgramable()).toBe("2027-01-01");
  });
});
