/**
 * ProveedorSesion.test.tsx
 * Pruebas de la sesión: iniciar, recuperar al recargar y cerrar por caducidad.
 * fetch está simulado: no se hace ninguna petición real.
 */

import { act, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CLAVE_TOKEN, CLAVE_USUARIO, EVENTO_SESION_CADUCADA } from "../../config/constantes";
import type { Usuario } from "../../tipos/usuario";
import { useSesion } from "../../contextos/contexto-sesion";
import ProveedorSesion from "../../contextos/ProveedorSesion";

const usuarioPrueba: Usuario = {
  id: 1,
  nombre: "Vecina Prueba",
  email: "vecino@conexionrural.es",
  rol: "USUARIO",
  creadoEn: "2026-01-01T00:00:00.000Z",
};

// Componente mínimo que enseña el usuario y un botón para iniciar sesión.
function Sonda() {
  const { usuario, iniciarSesion } = useSesion();

  return (
    <div>
      <p>{usuario ? `Hola ${usuario.nombre}` : "Sin sesión"}</p>
      <button type="button" onClick={() => iniciarSesion("vecino@conexionrural.es", "Prueba1234")}>
        Entrar
      </button>
    </div>
  );
}

function pintarSonda() {
  render(
    <ProveedorSesion>
      <Sonda />
    </ProveedorSesion>,
  );
}

// Deja en localStorage una sesión como la que guarda el login.
function guardarSesionDePrueba() {
  localStorage.setItem(CLAVE_TOKEN, "token-de-prueba");
  localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuarioPrueba));
}

describe("ProveedorSesion", () => {
  const fetchFalso = vi.fn();

  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it("inicia sesión y la guarda en localStorage", async () => {
    fetchFalso.mockResolvedValue(
      new Response(
        JSON.stringify({ datos: { token: "token-de-prueba", usuario: usuarioPrueba } }),
        { status: 200 },
      ),
    );
    pintarSonda();

    await userEvent.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Hola Vecina Prueba")).toBeInTheDocument();
    expect(localStorage.getItem(CLAVE_TOKEN)).toBe("token-de-prueba");
    expect(JSON.parse(localStorage.getItem(CLAVE_USUARIO) ?? "")).toEqual(usuarioPrueba);
  });

  it("recupera la sesión guardada al montarse", () => {
    guardarSesionDePrueba();

    pintarSonda();

    expect(screen.getByText("Hola Vecina Prueba")).toBeInTheDocument();
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("cierra la sesión cuando el cliente avisa de que ha caducado", () => {
    guardarSesionDePrueba();
    pintarSonda();

    act(() => {
      window.dispatchEvent(new Event(EVENTO_SESION_CADUCADA));
    });

    expect(screen.getByText("Sin sesión")).toBeInTheDocument();
    expect(localStorage.getItem(CLAVE_TOKEN)).toBeNull();
    expect(localStorage.getItem(CLAVE_USUARIO)).toBeNull();
  });
});
