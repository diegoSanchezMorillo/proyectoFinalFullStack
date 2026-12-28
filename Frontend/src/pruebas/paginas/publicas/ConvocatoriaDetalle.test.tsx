/**
 * ConvocatoriaDetalle.test.tsx
 * Pruebas del detalle público de una convocatoria: datos, enlace, aviso de cerrada y 404.
 * fetch está simulado: no se hace ninguna petición real.
 */

import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ProveedorSesion from "../../../contextos/ProveedorSesion";
import ConvocatoriaDetalle from "../../../paginas/publicas/ConvocatoriaDetalle";
import type { Convocatoria } from "../../../tipos/convocatoria";
import { crearConvocatoria } from "../../datos-prueba";
import { respuestaFalsa } from "../../respuesta-falsa";
import { simularDetalle } from "../../simular-detalle";

const fetchFalso = vi.fn();

// Monta la página en /convocatorias/20, como la abriría el enlace de una tarjeta.
function pintarDetalle() {
  render(
    <MemoryRouter initialEntries={["/convocatorias/20"]}>
      <ProveedorSesion>
        <Routes>
          <Route path="/convocatorias/:id" element={<ConvocatoriaDetalle />} />
        </Routes>
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

function responderCon(convocatoria: Convocatoria) {
  simularDetalle(fetchFalso, convocatoria);
}

describe("ConvocatoriaDetalle", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
  });

  it("muestra los datos, el plazo y el enlace, y pide la que indica la URL", async () => {
    responderCon(
      crearConvocatoria(20, "Curso de móvil", { enlace: "https://example.com/solicitud" }),
    );

    pintarDetalle();

    expect(
      await screen.findByRole("heading", { level: 1, name: "Curso de móvil" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Ayuntamiento de Estepa")).toBeInTheDocument();
    expect(screen.getByText("1 de diciembre de 2026")).toBeInTheDocument();
    expect(screen.getByText("31 de diciembre de 2026")).toBeInTheDocument();
    expect(screen.getByText("Descripción de Curso de móvil")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Ir a la web oficial" })).toHaveAttribute(
      "href",
      "https://example.com/solicitud",
    );
    expect(fetchFalso).toHaveBeenCalledWith(
      "http://api.prueba/api/v1/convocatorias/20",
      expect.anything(),
    );
    expect(await screen.findByText("Todavía no hay comentarios.")).toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledWith(
      expect.stringContaining("convocatoriaId=20"),
      expect.anything(),
    );
  });

  it("no muestra el botón cuando la convocatoria no tiene enlace", async () => {
    responderCon(crearConvocatoria(20, "Curso de móvil"));

    pintarDetalle();

    await screen.findByRole("heading", { level: 1, name: "Curso de móvil" });
    expect(screen.queryByRole("link", { name: "Ir a la web oficial" })).not.toBeInTheDocument();
  });

  it("avisa de que el plazo ha terminado cuando está cerrada", async () => {
    responderCon(crearConvocatoria(20, "Curso de móvil", { estado: "CERRADA" }));

    pintarDetalle();

    expect(
      await screen.findByText("El plazo de esta convocatoria ha terminado."),
    ).toBeInTheDocument();
  });

  it("no ofrece escribir comentarios cuando está cerrada", async () => {
    responderCon(crearConvocatoria(20, "Curso de móvil", { estado: "CERRADA" }));

    pintarDetalle();

    expect(
      await screen.findByText("La convocatoria está cerrada y ya no admite comentarios."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("muestra el mensaje de la API cuando la convocatoria no existe", async () => {
    fetchFalso.mockResolvedValue(
      respuestaFalsa(404, {
        error: { codigo: "NO_ENCONTRADO", mensaje: "La convocatoria no existe" },
      }),
    );

    pintarDetalle();

    expect(await screen.findByRole("alert")).toHaveTextContent("La convocatoria no existe");
    expect(screen.getByRole("link", { name: "Volver a convocatorias" })).toHaveAttribute(
      "href",
      "/convocatorias",
    );
  });
});
