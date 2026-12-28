/**
 * Inicio.test.tsx
 * Pruebas de la página de inicio: convocatorias que cierran pronto, últimas publicaciones,
 * avisos de lista vacía y errores independientes. fetch está simulado: no se hace ninguna
 * petición real.
 */

import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { ELEMENTOS_EN_INICIO } from "../../../config/constantes";
import Inicio from "../../../paginas/publicas/Inicio";
import type { Convocatoria } from "../../../tipos/convocatoria";
import type { Publicacion } from "../../../tipos/publicacion";
import { crearConvocatoria, crearPublicacion } from "../../datos-prueba";
import { respuestaFalsa } from "../../respuesta-falsa";

const fetchFalso = vi.fn();

// Responde a cada una de las dos listas de la página; un 500 simula que una de ellas falla.
function simularInicio(proximas: Convocatoria[] | "fallo", ultimas: Publicacion[] | "fallo") {
  fetchFalso.mockImplementation(async (url: string) => {
    const lista = url.includes("/convocatorias/proximas-a-cerrar") ? proximas : ultimas;
    if (lista === "fallo") {
      return respuestaFalsa(500, {
        error: { codigo: "ERROR_INTERNO", mensaje: "El servidor ha fallado" },
      });
    }
    return respuestaFalsa(200, {
      datos: lista,
      meta: { pagina: 1, limite: ELEMENTOS_EN_INICIO, total: lista.length },
    });
  });
}

function pintarInicio() {
  render(
    <MemoryRouter>
      <Inicio />
    </MemoryRouter>,
  );
}

describe("Inicio", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
  });

  it("muestra las convocatorias que cierran pronto y las últimas publicaciones", async () => {
    simularInicio(
      [crearConvocatoria(1, "Curso de móvil"), crearConvocatoria(2, "Ayuda para tiendas")],
      [crearPublicacion(1, "Charla de comercio")],
    );

    pintarInicio();

    expect(await screen.findByText("Curso de móvil")).toBeInTheDocument();
    expect(screen.getByText("Ayuda para tiendas")).toBeInTheDocument();
    expect(await screen.findByText("Charla de comercio")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Cierran pronto" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Últimas publicaciones" })).toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledTimes(2);
    for (const [url] of fetchFalso.mock.calls) {
      expect(String(url)).toContain(`limite=${ELEMENTOS_EN_INICIO}`);
    }
  });

  it("tiene los dos botones de la cabecera con su enlace", async () => {
    simularInicio([], []);

    pintarInicio();

    expect(screen.getByRole("link", { name: "Ver publicaciones" })).toHaveAttribute(
      "href",
      "/publicaciones",
    );
    expect(screen.getByRole("link", { name: "Ver convocatorias" })).toHaveAttribute(
      "href",
      "/convocatorias",
    );
    await screen.findByText("Todavía no hay publicaciones.");
  });

  it("avisa cuando no hay convocatorias próximas ni publicaciones", async () => {
    simularInicio([], []);

    pintarInicio();

    expect(
      await screen.findByText("Ninguna convocatoria cierra en los próximos días."),
    ).toBeInTheDocument();
    expect(await screen.findByText("Todavía no hay publicaciones.")).toBeInTheDocument();
  });

  it("si una lista falla, enseña su error y la otra sigue funcionando", async () => {
    simularInicio("fallo", [crearPublicacion(1, "Charla de comercio")]);

    pintarInicio();

    expect(await screen.findByRole("alert")).toHaveTextContent("El servidor ha fallado");
    expect(await screen.findByText("Charla de comercio")).toBeInTheDocument();
  });
});
