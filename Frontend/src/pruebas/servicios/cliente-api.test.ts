/**
 * cliente-api.test.ts
 * Pruebas del cliente de la API, con fetch simulado: no se hace ninguna petición real.
 */

import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CLAVE_TOKEN, EVENTO_SESION_CADUCADA } from "../../config/constantes";
import { respuestaFalsa } from "../respuesta-falsa";
import { ErrorApi } from "../../utilidades/error-api";
import { peticion } from "../../servicios/cliente-api";

describe("peticion", () => {
  const fetchFalso = vi.fn();
  const alCaducar = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
    window.addEventListener(EVENTO_SESION_CADUCADA, alCaducar);
  });

  afterEach(() => {
    fetchFalso.mockReset();
    alCaducar.mockReset();
    window.removeEventListener(EVENTO_SESION_CADUCADA, alCaducar);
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

  it("añade los parámetros a la URL y omite los vacíos", async () => {
    fetchFalso.mockResolvedValue(respuestaFalsa(200, { datos: [] }));

    await peticion("/publicaciones", {
      parametros: { pagina: 2, limite: 6, categoria: "", localidad: undefined },
    });

    expect(fetchFalso).toHaveBeenCalledWith(
      "http://api.prueba/api/v1/publicaciones?pagina=2&limite=6",
      expect.anything(),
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

  it("avisa de que la sesión ha caducado cuando la API responde TOKEN_CADUCADO", async () => {
    fetchFalso.mockResolvedValue(
      respuestaFalsa(401, { error: { codigo: "TOKEN_CADUCADO", mensaje: "Token caducado" } }),
    );

    await expect(peticion("/prueba")).rejects.toMatchObject({
      estado: 401,
      codigo: "TOKEN_CADUCADO",
    });

    expect(alCaducar).toHaveBeenCalledTimes(1);
  });

  it("no avisa de caducidad cuando las credenciales del login son incorrectas", async () => {
    fetchFalso.mockResolvedValue(
      respuestaFalsa(401, {
        error: { codigo: "CREDENCIALES_INVALIDAS", mensaje: "Email o contraseña incorrectos" },
      }),
    );

    await expect(peticion("/auth/login", { metodo: "POST" })).rejects.toMatchObject({
      estado: 401,
      codigo: "CREDENCIALES_INVALIDAS",
    });

    expect(alCaducar).not.toHaveBeenCalled();
  });

  it("envía un FormData tal cual, sin Content-Type de JSON", async () => {
    fetchFalso.mockResolvedValue(respuestaFalsa(200, { datos: {} }));
    const formulario = new FormData();
    formulario.append("imagen", new File(["x"], "foto.png", { type: "image/png" }));

    await peticion("/publicaciones/5/imagen", { metodo: "PUT", cuerpo: formulario });

    const opciones = fetchFalso.mock.calls[0][1];
    expect(opciones.body).toBe(formulario);
    expect(opciones.headers).not.toHaveProperty("Content-Type");
  });
});
