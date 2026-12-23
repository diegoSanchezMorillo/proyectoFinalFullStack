/**
 * PublicacionesGestion.test.tsx
 * Pruebas del listado de gestión: filas, filtro por estado, permisos de borrado y borrar.
 * fetch está simulado: la lista vive en una variable que el DELETE modifica.
 */

import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ProveedorSesion from "../../../contextos/ProveedorSesion";
import PublicacionesGestion from "../../../paginas/panel/PublicacionesGestion";
import type { PublicacionGestion } from "../../../tipos/publicacion";
import type { Rol } from "../../../tipos/usuario";
import { crearPublicacionGestion } from "../../datos-prueba";
import { respuestaFalsa } from "../../respuesta-falsa";
import { guardarSesionDePrueba } from "../../sesion-prueba";

const fetchFalso = vi.fn();

// Lista que devuelve la API falsa; los tests la rellenan y el DELETE la modifica.
let publicaciones: PublicacionGestion[] = [];

function simularApiGestion() {
  fetchFalso.mockImplementation(async (url: string, opciones: RequestInit) => {
    if (opciones.method === "DELETE") {
      publicaciones = publicaciones.filter((publicacion) => !url.endsWith(`/${publicacion.id}`));
      return respuestaFalsa(204);
    }

    return respuestaFalsa(200, {
      datos: publicaciones,
      meta: { pagina: 1, limite: 10, total: publicaciones.length },
    });
  });
}

function pintarPagina(rol: Rol) {
  guardarSesionDePrueba(rol);
  render(
    <MemoryRouter initialEntries={["/panel/publicaciones"]}>
      <ProveedorSesion>
        <PublicacionesGestion />
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

// Peticiones DELETE que ha hecho la página.
function borrados() {
  return fetchFalso.mock.calls.filter(([, opciones]) => opciones.method === "DELETE");
}

describe("PublicacionesGestion", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
    simularApiGestion();
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
    localStorage.clear();
    publicaciones = [];
  });

  it("muestra cada publicación con su estado y su fecha", async () => {
    publicaciones = [
      crearPublicacionGestion(1, "Charla de comercio", {
        estado: "PUBLICADA",
        fechaPublicacion: "2026-12-17T12:00:00.000Z",
      }),
      crearPublicacionGestion(2, "Borrador de ayudas"),
      crearPublicacionGestion(3, "Curso programado", {
        estado: "PROGRAMADA",
        fechaPublicacion: "2026-12-31T00:00:00.000Z",
      }),
    ];

    pintarPagina("ADMIN");

    // Dentro de la tabla: las opciones del filtro también se llaman "Publicada", "Borrador"...
    const tabla = await screen.findByRole("table");
    expect(within(tabla).getByText("Charla de comercio")).toBeInTheDocument();
    expect(within(tabla).getByText("Publicada")).toBeInTheDocument();
    expect(within(tabla).getByText("Borrador")).toBeInTheDocument();
    expect(within(tabla).getByText("Programada")).toBeInTheDocument();
    expect(within(tabla).getByText("17 de diciembre de 2026")).toBeInTheDocument();
    expect(within(tabla).getByText("31 de diciembre de 2026")).toBeInTheDocument();
    expect(within(tabla).getByText("—")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Nueva publicación" })).toHaveAttribute(
      "href",
      "/panel/publicaciones/nueva",
    );
  });

  it("avisa cuando todavía no hay publicaciones", async () => {
    pintarPagina("EDITOR");

    expect(await screen.findByText("Todavía no hay publicaciones.")).toBeInTheDocument();
  });

  it("pide a la API solo las del estado elegido en el filtro", async () => {
    publicaciones = [crearPublicacionGestion(2, "Borrador de ayudas")];
    const usuario = userEvent.setup();
    pintarPagina("ADMIN");

    await screen.findByRole("table");
    await usuario.selectOptions(screen.getByLabelText("Estado"), "BORRADOR");

    await waitFor(() =>
      expect(fetchFalso).toHaveBeenCalledWith(
        expect.stringContaining("estado=BORRADOR"),
        expect.anything(),
      ),
    );
  });

  it("al EDITOR le ofrece editar pero no borrar", async () => {
    publicaciones = [crearPublicacionGestion(2, "Borrador de ayudas")];

    pintarPagina("EDITOR");

    expect(await screen.findByText("Tus publicaciones.")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Editar" })).toHaveAttribute(
      "href",
      "/panel/publicaciones/2",
    );
    expect(screen.queryByRole("button", { name: "Borrar" })).not.toBeInTheDocument();
  });

  it("el ADMIN borra una publicación solo después de confirmar", async () => {
    publicaciones = [crearPublicacionGestion(2, "Borrador de ayudas")];
    const usuario = userEvent.setup();
    pintarPagina("ADMIN");

    await screen.findByText("Todas las publicaciones.");
    await usuario.click(await screen.findByRole("button", { name: "Borrar" }));

    expect(screen.getByText("¿Seguro?")).toBeInTheDocument();
    expect(borrados()).toHaveLength(0);

    await usuario.click(screen.getByRole("button", { name: "Sí, borrar" }));

    expect(await screen.findByText("Todavía no hay publicaciones.")).toBeInTheDocument();
    expect(borrados()[0][0]).toBe("http://api.prueba/api/v1/publicaciones/2");
  });
});
