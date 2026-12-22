/**
 * Convocatorias.test.tsx
 * Pruebas del listado público de convocatorias: tarjetas, lista vacía, error, paginación
 * y filtros. fetch está simulado: no se hace ninguna petición real.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { CONVOCATORIAS_POR_PAGINA } from "../../../config/constantes";
import Convocatorias from "../../../paginas/publicas/Convocatorias";
import { crearConvocatoria } from "../../datos-prueba";
import { respuestaFalsa } from "../../respuesta-falsa";
import { simularApi } from "../../simular-api";

const fetchFalso = vi.fn();

function pintarListado() {
  render(
    <MemoryRouter initialEntries={["/convocatorias"]}>
      <Convocatorias />
    </MemoryRouter>,
  );
}

describe("Convocatorias", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
  });

  it("muestra una tarjeta por convocatoria, con su estado, su fecha límite y su enlace", async () => {
    simularApi(
      fetchFalso,
      [
        crearConvocatoria(1, "Curso de móvil"),
        crearConvocatoria(2, "Ayuda al comercio", { estado: "CERRADA" }),
      ],
      CONVOCATORIAS_POR_PAGINA,
    );

    pintarListado();

    const enlace = await screen.findByRole("link", { name: "Curso de móvil" });
    expect(enlace).toHaveAttribute("href", "/convocatorias/1");
    expect(screen.getByRole("link", { name: "Ayuda al comercio" })).toBeInTheDocument();
    expect(screen.getByText("Abierta", { selector: ".badge" })).toBeInTheDocument();
    expect(screen.getByText("Cerrada", { selector: ".badge" })).toBeInTheDocument();
    expect(screen.getAllByText("31 de diciembre de 2026")).toHaveLength(2);
  });

  it("avisa cuando no hay convocatorias", async () => {
    simularApi(fetchFalso, [], CONVOCATORIAS_POR_PAGINA);

    pintarListado();

    expect(await screen.findByText("No hay convocatorias con estos filtros.")).toBeInTheDocument();
  });

  it("muestra el mensaje cuando la API falla", async () => {
    fetchFalso.mockImplementation(async (url: string) => {
      if (url.includes("/convocatorias")) {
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
    simularApi(fetchFalso, [crearConvocatoria(1, "Curso de móvil")], CONVOCATORIAS_POR_PAGINA, 8);
    pintarListado();
    expect(await screen.findByText("Página 1 de 2")).toBeInTheDocument();

    await userEvent.click(screen.getByRole("button", { name: "Siguiente" }));

    expect(await screen.findByText("Página 2 de 2")).toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledWith(expect.stringContaining("pagina=2"), expect.anything());
  });

  it("filtra por tipo al elegirlo en el desplegable", async () => {
    simularApi(fetchFalso, [crearConvocatoria(1, "Curso de móvil")], CONVOCATORIAS_POR_PAGINA);
    pintarListado();
    await screen.findByRole("link", { name: "Curso de móvil" });

    await userEvent.selectOptions(screen.getByLabelText("Tipo"), "Curso");

    expect(fetchFalso).toHaveBeenCalledWith(
      expect.stringContaining("tipo=CURSO"),
      expect.anything(),
    );
  });
});
