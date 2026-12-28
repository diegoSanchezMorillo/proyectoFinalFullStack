/**
 * Registro.test.tsx
 * Pruebas del formulario de registro: validación, registro correcto (crea la cuenta e inicia
 * sesión) y email repetido. fetch está simulado: no se hace ninguna petición real.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CLAVE_TOKEN } from "../../../config/constantes";
import ProveedorSesion from "../../../contextos/ProveedorSesion";
import Registro from "../../../paginas/publicas/Registro";
import { respuestaFalsa } from "../../respuesta-falsa";

const fetchFalso = vi.fn();

const USUARIO = {
  id: 9,
  nombre: "Vecina Nueva",
  email: "nueva@conexionrural.es",
  rol: "USUARIO",
  creadoEn: "2026-12-30T10:00:00.000Z",
};

function pintarRegistro() {
  render(
    <MemoryRouter initialEntries={["/registro"]}>
      <ProveedorSesion>
        <Routes>
          <Route path="/registro" element={<Registro />} />
          <Route path="/" element={<p>Página de inicio</p>} />
        </Routes>
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

async function rellenar(usuario: ReturnType<typeof userEvent.setup>, clave: string) {
  await usuario.type(screen.getByLabelText("Nombre"), "Vecina Nueva");
  await usuario.type(screen.getByLabelText("Email"), "nueva@conexionrural.es");
  await usuario.type(screen.getByLabelText("Contraseña"), clave);
}

// Peticiones que ha hecho la página, solo con el final de la ruta ("/auth/registro").
function rutasPedidas() {
  return fetchFalso.mock.calls.map(([url]) => String(url).replace("http://api.prueba/api/v1", ""));
}

describe("Registro", () => {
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
    pintarRegistro();

    await usuario.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(screen.getByText("El nombre debe tener al menos 2 caracteres")).toBeInTheDocument();
    expect(screen.getByText("El email es obligatorio")).toBeInTheDocument();
    expect(screen.getByText("La contraseña debe tener al menos 8 caracteres")).toBeInTheDocument();
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("exige un carácter especial en la contraseña", async () => {
    const usuario = userEvent.setup();
    pintarRegistro();

    await rellenar(usuario, "Prueba1234");
    await usuario.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(
      screen.getByText("La contraseña debe tener al menos un carácter especial"),
    ).toBeInTheDocument();
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("crea la cuenta, inicia sesión con los mismos datos y vuelve al inicio", async () => {
    fetchFalso.mockImplementation(async (url: string) => {
      if (url.endsWith("/auth/registro")) {
        return respuestaFalsa(201, { datos: USUARIO, mensaje: "Usuario creado" });
      }
      return respuestaFalsa(200, { datos: { token: "token-nuevo", usuario: USUARIO } });
    });
    const usuario = userEvent.setup();
    pintarRegistro();

    await rellenar(usuario, "Prueba1234!");
    await usuario.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(await screen.findByText("Página de inicio")).toBeInTheDocument();
    expect(rutasPedidas()).toEqual(["/auth/registro", "/auth/login"]);
    expect(JSON.parse(fetchFalso.mock.calls[0][1].body)).toEqual({
      nombre: "Vecina Nueva",
      email: "nueva@conexionrural.es",
      contrasena: "Prueba1234!",
    });
    expect(localStorage.getItem(CLAVE_TOKEN)).toBe("token-nuevo");
  });

  it("si el email ya está registrado, el error sale junto al campo y no inicia sesión", async () => {
    fetchFalso.mockResolvedValue(
      respuestaFalsa(409, {
        error: { codigo: "EMAIL_YA_REGISTRADO", mensaje: "Ese email ya está registrado" },
      }),
    );
    const usuario = userEvent.setup();
    pintarRegistro();

    await rellenar(usuario, "Prueba1234!");
    await usuario.click(screen.getByRole("button", { name: "Crear cuenta" }));

    expect(await screen.findByText("Ese email ya está registrado")).toBeInTheDocument();
    expect(screen.getByLabelText("Email")).toHaveAttribute("aria-invalid", "true");
    expect(rutasPedidas()).toEqual(["/auth/registro"]);
    expect(localStorage.getItem(CLAVE_TOKEN)).toBeNull();
  });
});
