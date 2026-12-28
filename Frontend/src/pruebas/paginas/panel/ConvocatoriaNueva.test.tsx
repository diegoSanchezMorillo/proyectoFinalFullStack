/**
 * ConvocatoriaNueva.test.tsx
 * Prueba de crear una convocatoria: se rellena el formulario, se envía a la API y se vuelve al
 * listado. fetch está simulado.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ConvocatoriaNueva from "../../../paginas/panel/ConvocatoriaNueva";
import { crearConvocatoria } from "../../datos-prueba";
import { DATOS_CONVOCATORIA, rellenarFormularioConvocatoria } from "../../formulario-convocatoria";
import { respuestaFalsa } from "../../respuesta-falsa";

const fetchFalso = vi.fn();

function pintarPagina() {
  render(
    <MemoryRouter initialEntries={["/panel/convocatorias/nueva"]}>
      <Routes>
        <Route path="/panel/convocatorias/nueva" element={<ConvocatoriaNueva />} />
        <Route path="/panel/convocatorias" element={<p>Listado de convocatorias</p>} />
      </Routes>
    </MemoryRouter>,
  );
}

// Peticiones POST que ha hecho la página.
function envios() {
  return fetchFalso.mock.calls.filter(([, opciones]) => opciones.method === "POST");
}

describe("ConvocatoriaNueva", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
    fetchFalso.mockImplementation(async (url: string, opciones: RequestInit) => {
      if (opciones.method === "POST") {
        return respuestaFalsa(201, {
          datos: crearConvocatoria(30, DATOS_CONVOCATORIA.titulo),
          mensaje: "Convocatoria creada",
        });
      }

      // Las opciones de los desplegables: una categoría y una localidad.
      const datos = url.includes("/categorias")
        ? [{ id: 16, nombre: "Comercio local", slug: "comercio-local" }]
        : [{ id: 21, nombre: "Estepa" }];
      return respuestaFalsa(200, { datos, meta: { pagina: 1, limite: 100, total: 1 } });
    });
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
  });

  it("crea la convocatoria y vuelve al listado", async () => {
    const usuario = userEvent.setup();
    pintarPagina();

    await rellenarFormularioConvocatoria(usuario);
    await usuario.click(screen.getByRole("button", { name: "Crear convocatoria" }));

    expect(await screen.findByText("Listado de convocatorias")).toBeInTheDocument();
    const envio = envios()[0];
    expect(envio[0]).toBe("http://api.prueba/api/v1/convocatorias");
    expect(JSON.parse(envio[1].body)).toEqual({
      ...DATOS_CONVOCATORIA,
      enlace: null,
      categoriaId: 16,
      localidades: [21],
    });
  });

  it("no envía nada y avisa si el formulario está vacío", async () => {
    const usuario = userEvent.setup();
    pintarPagina();

    await usuario.click(await screen.findByRole("button", { name: "Crear convocatoria" }));

    // "Elige un tipo" es también la primera opción del desplegable: se mira su marca de error.
    expect(screen.getByLabelText("Tipo")).toHaveAttribute("aria-invalid", "true");
    expect(screen.getByText("Elige la fecha de inicio")).toBeInTheDocument();
    expect(screen.getByText("Elige la fecha límite")).toBeInTheDocument();
    expect(screen.getByText("Elige al menos una localidad")).toBeInTheDocument();
    expect(envios()).toHaveLength(0);
  });
});
