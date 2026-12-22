/**
 * Publicaciones.test.tsx
 * Pruebas del listado público: tarjetas, lista vacía, error, paginación y filtros.
 * fetch está simulado: no se hace ninguna petición real.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { PUBLICACIONES_POR_PAGINA } from "../../../config/constantes";
import { respuestaFalsa } from "../../respuesta-falsa";
import type { Publicacion } from "../../../tipos/publicacion";
import Publicaciones from "../../../paginas/publicas/Publicaciones";
import { simularApi } from "../../simular-api";

const fetchFalso = vi.fn();

function crearPublicacion(id: number, titulo: string): Publicacion {
  return {
    id,
    titulo,
    slug: `publicacion-${id}`,
    resumen: `Resumen de ${titulo}`,
    imagen: null,
    fechaPublicacion: "2026-12-17T17:32:44.138Z",
    autor: { id: 1, nombre: "Equipo editorial" },
    categoria: { id: 16, nombre: "Comercio local", slug: "comercio-local" },
    localidades: [{ id: 21, nombre: "Estepa" }],
  };
}

function pintarListado() {
  render(
    <MemoryRouter initialEntries={["/publicaciones"]}>
      <Publicaciones />
    </MemoryRouter>,
  );
}

describe("Publicaciones", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
  });

  it("muestra una tarjeta por publicación, con enlace a su detalle", async () => {
    simularApi(
      fetchFalso,
      [crearPublicacion(1, "Charla de comercio"), crearPublicacion(2, "Curso de móvil")],
      PUBLICACIONES_POR_PAGINA,
    );

    pintarListado();

    const enlace = await screen.findByRole("link", { name: "Charla de comercio" });
    expect(enlace).toHaveAttribute("href", "/publicaciones/1");
    expect(screen.getByRole("link", { name: "Curso de móvil" })).toBeInTheDocument();
  });

  it("avisa cuando no hay publicaciones", async () => {
    simularApi(fetchFalso, [], PUBLICACIONES_POR_PAGINA);

    pintarListado();

    expect(await screen.findByText("No hay publicaciones con estos filtros.")).toBeInTheDocument();
  });

  it("muestra el mensaje cuando la API falla", async () => {
    fetchFalso.mockImplementation(async (url: string) => {
      if (url.includes("/publicaciones")) {
        return respuestaFalsa(500, {
          error: { codigo: "ERROR_INTERNO", mensaje: "Fallo del servidor" },
        });
      }
      return respuestaFalsa(200, { datos: [], meta: { pagina: 1, limite: 100, total: 0 } });
    });

    pintarListado();

    expect(await screen.findByRole("alert")).toHaveTextContent("Fallo del servidor");
  });

  it("pide la página siguiente al pulsar Siguiente", async () => {
    simularApi(
      fetchFalso,
      [crearPublicacion(1, "Charla de comercio")],
      PUBLICACIONES_POR_PAGINA,
      8,
    );
    pintarListado();
    expect(await screen.findByText("Página 1 de 2")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));

    expect(await screen.findByText("Página 2 de 2")).toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledWith(expect.stringContaining("pagina=2"), expect.anything());
  });

  it("filtra por categoría al elegirla en el desplegable", async () => {
    simularApi(fetchFalso, [crearPublicacion(1, "Charla de comercio")], PUBLICACIONES_POR_PAGINA);
    pintarListado();
    await screen.findByRole("option", { name: "Comercio local" });

    await userEvent.selectOptions(screen.getByLabelText("Categoría"), "Comercio local");

    expect(fetchFalso).toHaveBeenCalledWith(
      expect.stringContaining("categoria=16"),
      expect.anything(),
    );
  });
});
