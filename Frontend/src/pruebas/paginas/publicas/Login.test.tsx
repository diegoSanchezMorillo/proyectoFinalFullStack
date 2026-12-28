/**
 * Login.test.tsx
 * Pruebas del formulario de inicio de sesión: validación, login correcto y credenciales
 * incorrectas. fetch está simulado: no se hace ninguna petición real.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CLAVE_TOKEN } from "../../../config/constantes";
import ProveedorSesion from "../../../contextos/ProveedorSesion";
import Login from "../../../paginas/publicas/Login";
import { respuestaFalsa } from "../../respuesta-falsa";

const fetchFalso = vi.fn();

const USUARIO = {
  id: 3,
  nombre: "Vecina Prueba",
  email: "vecino@conexionrural.es",
  rol: "USUARIO",
  creadoEn: "2026-01-01T00:00:00.000Z",
};

function pintarLogin() {
  render(
    <MemoryRouter initialEntries={["/login"]}>
      <ProveedorSesion>
        <Routes>
          <Route path="/login" element={<Login />} />
          <Route path="/" element={<p>Página de inicio</p>} />
        </Routes>
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

async function rellenar(usuario: ReturnType<typeof userEvent.setup>, email: string, clave: string) {
  await usuario.type(screen.getByLabelText("Email"), email);
  await usuario.type(screen.getByLabelText("Contraseña"), clave);
}

describe("Login", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it("no envía nada y avisa en cada campo si el formulario está vacío", async () => {
    const usuario = userEvent.setup();
    pintarLogin();

    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    expect(screen.getByText("El email es obligatorio")).toBeInTheDocument();
    expect(screen.getByText("La contraseña es obligatoria")).toBeInTheDocument();
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("avisa si el email no es válido", async () => {
    const usuario = userEvent.setup();
    pintarLogin();

    await rellenar(usuario, "esto-no-es-un-email", "Prueba1234!");
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    expect(screen.getByText("El email no es válido")).toBeInTheDocument();
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("inicia sesión, guarda el token y vuelve al inicio", async () => {
    fetchFalso.mockResolvedValue(
      respuestaFalsa(200, { datos: { token: "token-de-prueba", usuario: USUARIO } }),
    );
    const usuario = userEvent.setup();
    pintarLogin();

    await rellenar(usuario, "vecino@conexionrural.es", "Prueba1234");
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByText("Página de inicio")).toBeInTheDocument();
    expect(localStorage.getItem(CLAVE_TOKEN)).toBe("token-de-prueba");
    const [url, opciones] = fetchFalso.mock.calls[0];
    expect(url).toBe("http://api.prueba/api/v1/auth/login");
    expect(JSON.parse(opciones.body)).toEqual({
      email: "vecino@conexionrural.es",
      contrasena: "Prueba1234",
    });
  });

  it("si las credenciales no son correctas, enseña el error y se queda en el login", async () => {
    fetchFalso.mockResolvedValue(
      respuestaFalsa(401, {
        error: { codigo: "CREDENCIALES_INVALIDAS", mensaje: "Email o contraseña incorrectos" },
      }),
    );
    const usuario = userEvent.setup();
    pintarLogin();

    await rellenar(usuario, "vecino@conexionrural.es", "ClaveErronea1!");
    await usuario.click(screen.getByRole("button", { name: "Entrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Email o contraseña incorrectos");
    expect(screen.queryByText("Página de inicio")).not.toBeInTheDocument();
    expect(localStorage.getItem(CLAVE_TOKEN)).toBeNull();
  });
});
