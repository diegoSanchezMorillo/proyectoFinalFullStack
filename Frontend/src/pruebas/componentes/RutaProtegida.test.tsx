/**
 * RutaProtegida.test.tsx
 * Pruebas de la ruta protegida: sin sesión, con sesión y con distintos roles.
 */

import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";

import { CLAVE_TOKEN, CLAVE_USUARIO, ROLES_PANEL } from "../../config/constantes";
import ProveedorSesion from "../../contextos/ProveedorSesion";
import type { Rol, Usuario } from "../../tipos/usuario";
import RutaProtegida from "../../componentes/RutaProtegida";

// Deja en localStorage una sesión del rol indicado, como la que guarda el login.
function guardarSesionDePrueba(rol: Rol) {
  const usuario: Usuario = {
    id: 1,
    nombre: "Usuario Prueba",
    email: "prueba@conexionrural.es",
    rol,
    creadoEn: "2026-01-01T00:00:00.000Z",
  };
  localStorage.setItem(CLAVE_TOKEN, "token-de-prueba");
  localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
}

// Monta la ruta protegida en /privada, con una página de login a la que redirigir.
function pintarRuta(roles?: Rol[]) {
  render(
    <MemoryRouter initialEntries={["/privada"]}>
      <ProveedorSesion>
        <Routes>
          <Route path="/login" element={<p>Página de login</p>} />
          <Route
            path="/privada"
            element={
              <RutaProtegida roles={roles}>
                <p>Contenido privado</p>
              </RutaProtegida>
            }
          />
        </Routes>
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

describe("RutaProtegida", () => {
  afterEach(() => {
    localStorage.clear();
  });

  it("redirige al login cuando no hay sesión", () => {
    pintarRuta();

    expect(screen.getByText("Página de login")).toBeInTheDocument();
    expect(screen.queryByText("Contenido privado")).not.toBeInTheDocument();
  });

  it("muestra el contenido cuando hay sesión y no se piden roles", () => {
    guardarSesionDePrueba("USUARIO");

    pintarRuta();

    expect(screen.getByText("Contenido privado")).toBeInTheDocument();
  });

  it("avisa cuando el rol del usuario no está entre los permitidos", () => {
    guardarSesionDePrueba("USUARIO");

    pintarRuta(ROLES_PANEL);

    expect(screen.getByRole("alert")).toHaveTextContent("No tienes permiso");
    expect(screen.queryByText("Contenido privado")).not.toBeInTheDocument();
  });

  it("muestra el contenido cuando el rol del usuario está entre los permitidos", () => {
    guardarSesionDePrueba("EDITOR");

    pintarRuta(ROLES_PANEL);

    expect(screen.getByText("Contenido privado")).toBeInTheDocument();
  });
});
