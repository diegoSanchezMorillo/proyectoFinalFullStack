/**
 * ConvocatoriasGestion.test.tsx
 * Pruebas del listado de gestión de convocatorias: filas, filtro, quién puede editar y borrar,
 * y borrar. fetch está simulado: la lista vive en una variable que el DELETE modifica.
 */

import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ProveedorSesion from "../../../contextos/ProveedorSesion";
import ConvocatoriasGestion from "../../../paginas/panel/ConvocatoriasGestion";
import type { Convocatoria } from "../../../tipos/convocatoria";
import type { Rol } from "../../../tipos/usuario";
import { crearConvocatoria } from "../../datos-prueba";
import { respuestaFalsa } from "../../respuesta-falsa";
import { guardarSesionDePrueba } from "../../sesion-prueba";

const fetchFalso = vi.fn();

// Lista que devuelve la API falsa; los tests la rellenan y el DELETE la modifica.
let convocatorias: Convocatoria[] = [];

function simularApiGestion() {
  fetchFalso.mockImplementation(async (url: string, opciones: RequestInit) => {
    if (opciones.method === "DELETE") {
      convocatorias = convocatorias.filter((convocatoria) => !url.endsWith(`/${convocatoria.id}`));
      return respuestaFalsa(204);
    }

    // Las opciones de los desplegables: una categoría y una localidad.
    if (url.includes("/categorias") || url.includes("/localidades")) {
      const datos = url.includes("/categorias")
        ? [{ id: 16, nombre: "Comercio local", slug: "comercio-local" }]
        : [{ id: 21, nombre: "Estepa" }];
      return respuestaFalsa(200, { datos, meta: { pagina: 1, limite: 100, total: 1 } });
    }

    return respuestaFalsa(200, {
      datos: convocatorias,
      meta: { pagina: 1, limite: 10, total: convocatorias.length },
    });
  });
}

function pintarPagina(rol: Rol) {
  guardarSesionDePrueba(rol);
  render(
    <MemoryRouter initialEntries={["/panel/convocatorias"]}>
      <ProveedorSesion>
        <ConvocatoriasGestion />
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

// La lista de la API falsa con una propia, una de otro autor y una propia ya cerrada.
function rellenarConvocatorias() {
  convocatorias = [
    crearConvocatoria(1, "Curso de móvil"),
    crearConvocatoria(2, "Ayuda para tiendas", { autor: { id: 2, nombre: "Otra editora" } }),
    crearConvocatoria(3, "Curso antiguo", { estado: "CERRADA" }),
  ];
}

// Peticiones DELETE que ha hecho la página.
function borrados() {
  return fetchFalso.mock.calls.filter(([, opciones]) => opciones.method === "DELETE");
}

describe("ConvocatoriasGestion", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
    simularApiGestion();
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
    localStorage.clear();
    convocatorias = [];
  });

  it("muestra cada convocatoria con su organismo, autor y plazo", async () => {
    rellenarConvocatorias();

    pintarPagina("ADMIN");

    const tabla = await screen.findByRole("table");
    expect(within(tabla).getByText("Curso de móvil")).toBeInTheDocument();
    expect(within(tabla).getByText("Ayuda para tiendas")).toBeInTheDocument();
    expect(within(tabla).getByText("Otra editora")).toBeInTheDocument();
    expect(within(tabla).getAllByText("Ayuntamiento de Estepa")).toHaveLength(3);
    expect(
      within(tabla).getAllByText("1 de diciembre de 2026 – 31 de diciembre de 2026"),
    ).toHaveLength(3);
    expect(screen.getByRole("link", { name: "Nueva convocatoria" })).toHaveAttribute(
      "href",
      "/panel/convocatorias/nueva",
    );
  });

  it("avisa cuando no hay convocatorias", async () => {
    pintarPagina("EDITOR");

    expect(await screen.findByText("No hay convocatorias con estos filtros.")).toBeInTheDocument();
  });

  it("pide a la API solo las del estado elegido en el filtro", async () => {
    rellenarConvocatorias();
    const usuario = userEvent.setup();
    pintarPagina("ADMIN");

    await screen.findByRole("table");
    await usuario.selectOptions(screen.getByLabelText("Estado"), "CERRADA");

    await waitFor(() =>
      expect(fetchFalso).toHaveBeenCalledWith(
        expect.stringContaining("estado=CERRADA"),
        expect.anything(),
      ),
    );
  });

  it("al EDITOR le ofrece editar solo las suyas abiertas y no le ofrece borrar", async () => {
    rellenarConvocatorias();

    pintarPagina("EDITOR");

    await screen.findByRole("table");
    // Solo la 1: la 2 es de otro autor y la 3 está cerrada.
    expect(screen.getAllByRole("link", { name: "Editar" })).toHaveLength(1);
    expect(screen.getByRole("link", { name: "Editar" })).toHaveAttribute(
      "href",
      "/panel/convocatorias/1",
    );
    expect(screen.getByText("Cerrada: no se puede editar")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Borrar" })).not.toBeInTheDocument();
  });

  it("al ADMIN le ofrece editar todas las abiertas y borrar todas", async () => {
    rellenarConvocatorias();

    pintarPagina("ADMIN");

    await screen.findByRole("table");
    expect(screen.getAllByRole("link", { name: "Editar" })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Borrar" })).toHaveLength(3);
  });

  it("el ADMIN borra una convocatoria solo después de confirmar", async () => {
    convocatorias = [crearConvocatoria(2, "Ayuda para tiendas")];
    const usuario = userEvent.setup();
    pintarPagina("ADMIN");

    await usuario.click(await screen.findByRole("button", { name: "Borrar" }));

    expect(screen.getByText("¿Seguro?")).toBeInTheDocument();
    expect(borrados()).toHaveLength(0);

    await usuario.click(screen.getByRole("button", { name: "Sí, borrar" }));

    expect(await screen.findByText("No hay convocatorias con estos filtros.")).toBeInTheDocument();
    expect(borrados()[0][0]).toBe("http://api.prueba/api/v1/convocatorias/2");
  });
});
