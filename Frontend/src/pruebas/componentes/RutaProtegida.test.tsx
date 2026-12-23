/**
 * RutaProtegida.test.tsx
 * Pruebas de la ruta protegida: sin sesión, con sesión y con distintos roles.
 */

import { render, screen } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { MemoryRouter, Route, Routes } from "react-router";

import { ROLES_PANEL } from "../../config/constantes";
import ProveedorSesion from "../../contextos/ProveedorSesion";
import type { Rol } from "../../tipos/usuario";
import RutaProtegida from "../../componentes/RutaProtegida";
import { guardarSesionDePrueba } from "../sesion-prueba";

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
