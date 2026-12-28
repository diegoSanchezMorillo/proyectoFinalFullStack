/**
 * ConvocatoriaEditar.test.tsx
 * Pruebas de editar una convocatoria: el formulario sale con sus datos, se guardan los cambios
 * y una convocatoria cerrada solo enseña un aviso. fetch está simulado.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ConvocatoriaEditar from "../../../paginas/panel/ConvocatoriaEditar";
import type { Convocatoria } from "../../../tipos/convocatoria";
import { crearConvocatoria } from "../../datos-prueba";
import { respuestaFalsa } from "../../respuesta-falsa";

const fetchFalso = vi.fn();

// La categoría 16 y la localidad 21 son las que devuelve la API falsa.
function crearConvocatoriaEditable(cambios: Partial<Convocatoria> = {}) {
  return crearConvocatoria(5, "Curso de móvil", {
    categoria: { id: 16, nombre: "Comercio local", slug: "comercio-local" },
    ...cambios,
  });
}

function simularApi(convocatoria: Convocatoria) {
  fetchFalso.mockImplementation(async (url: string, opciones: RequestInit) => {
    if (opciones.method === "PATCH") {
      return respuestaFalsa(200, { datos: convocatoria, mensaje: "Convocatoria actualizada" });
    }

    if (url.includes("/categorias") || url.includes("/localidades")) {
      const datos = url.includes("/categorias")
        ? [{ id: 16, nombre: "Comercio local", slug: "comercio-local" }]
        : [{ id: 21, nombre: "Estepa" }];
      return respuestaFalsa(200, { datos, meta: { pagina: 1, limite: 100, total: 1 } });
    }

    return respuestaFalsa(200, { datos: convocatoria });
  });
}

function pintarPagina() {
  render(
    <MemoryRouter initialEntries={["/panel/convocatorias/5"]}>
      <Routes>
        <Route path="/panel/convocatorias/:id" element={<ConvocatoriaEditar />} />
      </Routes>
    </MemoryRouter>,
  );
}

describe("ConvocatoriaEditar", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
  });

  it("rellena el formulario con los datos de la convocatoria", async () => {
    simularApi(crearConvocatoriaEditable({ enlace: "https://www.estepa.es" }));
    pintarPagina();

    expect(await screen.findByLabelText("Título")).toHaveValue("Curso de móvil");
    expect(screen.getByLabelText("Tipo")).toHaveValue("CURSO");
    expect(screen.getByLabelText("Organismo")).toHaveValue("Ayuntamiento de Estepa");
    expect(screen.getByLabelText("Enlace (opcional)")).toHaveValue("https://www.estepa.es");
    // Las fechas de la API se recortan al día.
    expect(screen.getByLabelText("Fecha de inicio")).toHaveValue("2026-12-01");
    expect(screen.getByLabelText("Fecha límite")).toHaveValue("2026-12-31");
    expect(screen.getByLabelText("Categoría")).toHaveValue("16");
    expect(screen.getByLabelText("Estepa")).toBeChecked();
  });

  it("guarda los cambios con un PATCH a la convocatoria", async () => {
    simularApi(crearConvocatoriaEditable());
    const usuario = userEvent.setup();
    pintarPagina();

    const titulo = await screen.findByLabelText("Título");
    await usuario.clear(titulo);
    await usuario.type(titulo, "Curso de móvil avanzado");
    await usuario.click(screen.getByRole("button", { name: "Guardar cambios" }));

    expect(await screen.findByText("Guardado correctamente.")).toBeInTheDocument();
    const envio = fetchFalso.mock.calls.find(([, opciones]) => opciones.method === "PATCH");
    expect(envio?.[0]).toBe("http://api.prueba/api/v1/convocatorias/5");
    expect(JSON.parse(envio?.[1].body)).toMatchObject({
      titulo: "Curso de móvil avanzado",
      enlace: null,
      fechaInicio: "2026-12-01",
      fechaLimite: "2026-12-31",
      categoriaId: 16,
      localidades: [21],
    });
  });

  it("enseña un aviso y no el formulario si la convocatoria está cerrada", async () => {
    simularApi(crearConvocatoriaEditable({ estado: "CERRADA" }));
    pintarPagina();

    expect(
      await screen.findByText("Esta convocatoria está cerrada y ya no se puede editar."),
    ).toBeInTheDocument();
    expect(screen.queryByLabelText("Título")).not.toBeInTheDocument();
  });
});
