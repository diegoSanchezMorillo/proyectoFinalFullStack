/**
 * PublicacionNueva.test.tsx
 * Prueba de crear una publicación: se rellena el formulario, se envía a la API y se abre la
 * página de edición de la publicación creada. fetch está simulado.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import PublicacionNueva from "../../../paginas/panel/PublicacionNueva";
import { crearPublicacionGestion } from "../../datos-prueba";
import { DATOS_FORMULARIO, rellenarFormulario } from "../../formulario-publicacion";
import { respuestaFalsa } from "../../respuesta-falsa";

const fetchFalso = vi.fn();

describe("PublicacionNueva", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
  });

  it("crea la publicación y abre su página de edición", async () => {
    fetchFalso.mockImplementation(async (url: string, opciones: RequestInit) => {
      if (opciones.method === "POST") {
        return respuestaFalsa(201, {
          datos: crearPublicacionGestion(30, DATOS_FORMULARIO.titulo),
          mensaje: "Publicación creada",
        });
      }

      // Las opciones de los desplegables: una categoría y una localidad.
      const datos = url.includes("/categorias")
        ? [{ id: 16, nombre: "Comercio local", slug: "comercio-local" }]
        : [{ id: 21, nombre: "Estepa" }];
      return respuestaFalsa(200, { datos, meta: { pagina: 1, limite: 100, total: 1 } });
    });
    const usuario = userEvent.setup();

    render(
      <MemoryRouter initialEntries={["/panel/publicaciones/nueva"]}>
        <Routes>
          <Route path="/panel/publicaciones/nueva" element={<PublicacionNueva />} />
          <Route path="/panel/publicaciones/:id" element={<p>Editando la publicación</p>} />
        </Routes>
      </MemoryRouter>,
    );

    await rellenarFormulario(usuario);
    await usuario.click(screen.getByRole("button", { name: "Crear publicación" }));

    expect(await screen.findByText("Editando la publicación")).toBeInTheDocument();
    const envio = fetchFalso.mock.calls.find(([, opciones]) => opciones.method === "POST");
    expect(JSON.parse(envio?.[1].body)).toEqual({
      ...DATOS_FORMULARIO,
      categoriaId: 16,
      localidades: [21],
    });
  });
});
