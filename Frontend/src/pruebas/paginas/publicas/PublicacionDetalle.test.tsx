/**
 * PublicacionDetalle.test.tsx
 * Pruebas del detalle público: datos, error 404 y contenido con HTML.
 * fetch está simulado: no se hace ninguna petición real.
 */

import { render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import { respuestaFalsa } from "../../respuesta-falsa";
import { simularDetalle } from "../../simular-detalle";
import ProveedorSesion from "../../../contextos/ProveedorSesion";
import type { PublicacionDetalle as DatosPublicacion } from "../../../tipos/publicacion";
import PublicacionDetalle from "../../../paginas/publicas/PublicacionDetalle";

const fetchFalso = vi.fn();

function crearDetalle(contenido: string): DatosPublicacion {
  return {
    id: 18,
    titulo: "Charla de comercio",
    slug: "charla-de-comercio",
    resumen: "Una charla gratuita para vender por internet.",
    contenido,
    imagen: null,
    fechaPublicacion: "2026-12-17T17:32:44.138Z",
    autor: { id: 1, nombre: "Equipo editorial" },
    categoria: { id: 16, nombre: "Comercio local", slug: "comercio-local" },
    localidades: [
      { id: 19, nombre: "Casariche" },
      { id: 21, nombre: "Estepa" },
    ],
  };
}

// Monta la página en /publicaciones/18, como la abriría el enlace de una tarjeta.
function pintarDetalle() {
  return render(
    <MemoryRouter initialEntries={["/publicaciones/18"]}>
      <ProveedorSesion>
        <Routes>
          <Route path="/publicaciones/:id" element={<PublicacionDetalle />} />
        </Routes>
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

describe("PublicacionDetalle", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
  });

  it("muestra los datos de la publicación y pide la que indica la URL", async () => {
    simularDetalle(fetchFalso, crearDetalle("La asociación organiza una charla."));

    pintarDetalle();

    expect(
      await screen.findByRole("heading", { level: 1, name: "Charla de comercio" }),
    ).toBeInTheDocument();
    expect(screen.getByText(/Por Equipo editorial/)).toBeInTheDocument();
    expect(screen.getByText("17 de diciembre de 2026")).toBeInTheDocument();
    expect(screen.getByText("Localidades: Casariche, Estepa")).toBeInTheDocument();
    expect(screen.getByText("La asociación organiza una charla.")).toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledWith(
      "http://api.prueba/api/v1/publicaciones/18",
      expect.anything(),
    );
    expect(await screen.findByText("Todavía no hay comentarios.")).toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledWith(
      expect.stringContaining("publicacionId=18"),
      expect.anything(),
    );
  });

  it("muestra el mensaje de la API cuando la publicación no existe", async () => {
    fetchFalso.mockResolvedValue(
      respuestaFalsa(404, {
        error: { codigo: "NO_ENCONTRADO", mensaje: "La publicación no existe" },
      }),
    );

    pintarDetalle();

    expect(await screen.findByRole("alert")).toHaveTextContent("La publicación no existe");
    expect(screen.getByRole("link", { name: "Volver a publicaciones" })).toHaveAttribute(
      "href",
      "/publicaciones",
    );
  });

  it("muestra el HTML del contenido como texto, sin interpretarlo", async () => {
    const contenido = "<b>negrita</b> y <script>alert(1)</script>";
    simularDetalle(fetchFalso, crearDetalle(contenido));

    const { container } = pintarDetalle();

    expect(await screen.findByText(contenido)).toBeInTheDocument();
    expect(container.querySelector("b")).toBeNull();
    expect(container.querySelector("script")).toBeNull();
  });
});
