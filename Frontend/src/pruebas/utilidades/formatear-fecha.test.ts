/**
 * formatear-fecha.test.ts
 * Pruebas del formato de fechas en español.
 */

import { describe, expect, it } from "vitest";

import { formatearDia, formatearFecha } from "../../utilidades/formatear-fecha";

describe("formatearFecha", () => {
  it("escribe un momento concreto como día, mes y año en español", () => {
    expect(formatearFecha("2026-12-17T12:00:00.000Z")).toBe("17 de diciembre de 2026");
  });
});

describe("formatearDia", () => {
  it("escribe el día en UTC aunque la hora local ya sea la del día siguiente", () => {
    expect(formatearDia("2026-12-31T23:59:59.000Z")).toBe("31 de diciembre de 2026");
  });
});
