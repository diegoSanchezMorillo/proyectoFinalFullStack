/**
 * cliente-api.test.ts
 * Pruebas del cliente de la API, con fetch simulado: no se hace ninguna petición real.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CLAVE_TOKEN } from "../config/constantes";
import { ErrorApi } from "../utilidades/error-api";
import { peticion } from "./cliente-api";

// Crea una respuesta falsa como la que devolvería fetch.
function respuestaFalsa(estado: number, cuerpo?: unknown) {
  return new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), { status: estado });
}

describe("peticion", () => {
  const fetchFalso = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it("devuelve el JSON cuando la API responde bien", async () => {
    fetchFalso.mockResolvedValue(respuestaFalsa(200, { datos: [1, 2], mensaje: "Hecho" }));

    const resultado = await peticion<{ datos: number[] }>("/prueba");

    expect(resultado.datos).toEqual([1, 2]);
    expect(fetchFalso).toHaveBeenCalledWith(
      "http://api.prueba/api/v1/prueba",
      expect.objectContaining({ method: "GET" }),
    );
  });

  it("convierte un error de la API en un ErrorApi", async () => {
    fetchFalso.mockResolvedValue(
      respuestaFalsa(409, { error: { codigo: "CATEGORIA_DUPLICADA", mensaje: "Ya existe" } }),
    );

    const intento = peticion("/categorias", { metodo: "POST", cuerpo: { nombre: "Cursos" } });

    await expect(intento).rejects.toBeInstanceOf(ErrorApi);
    await expect(intento).rejects.toMatchObject({ estado: 409, codigo: "CATEGORIA_DUPLICADA" });
  });

  it("lanza SIN_CONEXION si no se puede llegar a la API", async () => {
    fetchFalso.mockRejectedValue(new TypeError("Failed to fetch"));

    await expect(peticion("/prueba")).rejects.toMatchObject({ estado: 0, codigo: "SIN_CONEXION" });
  });

  it("envía el token guardado en la cabecera Authorization", async () => {
    localStorage.setItem(CLAVE_TOKEN, "token-de-prueba");
    fetchFalso.mockResolvedValue(respuestaFalsa(200, { datos: [] }));

    await peticion("/prueba");

    const opciones = fetchFalso.mock.calls[0][1];
    expect(opciones.headers.Authorization).toBe("Bearer token-de-prueba");
  });
});
