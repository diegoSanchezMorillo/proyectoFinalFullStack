/**
 * CambioEstadoPublicacion.test.tsx
 * Pruebas de los cambios de estado: publicar, programar y volver a borrador, con los avisos de
 * la API. fetch está simulado: no se hace ninguna petición real.
 */

import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import CambioEstadoPublicacion from "../../componentes/CambioEstadoPublicacion";
import type { EstadoPublicacion } from "../../tipos/publicacion";
import { crearPublicacionGestion } from "../datos-prueba";
import { respuestaFalsa } from "../respuesta-falsa";

const fetchFalso = vi.fn();

function pintar(estado: EstadoPublicacion = "BORRADOR", fecha: string | null = null) {
  render(<CambioEstadoPublicacion id={5} estadoInicial={estado} fechaInicial={fecha} />);
}

// La API devuelve la publicación con el estado y la fecha nuevos.
function responderCon(estado: EstadoPublicacion, fechaPublicacion: string | null) {
  fetchFalso.mockResolvedValue(
    respuestaFalsa(200, {
      datos: crearPublicacionGestion(5, "Charla de comercio", { estado, fechaPublicacion }),
      mensaje: "Publicación actualizada",
    }),
  );
}

// Cuerpos de las peticiones que ha hecho el componente.
function cuerposEnviados() {
  return fetchFalso.mock.calls.map(([, opciones]) => JSON.parse(opciones.body));
}

describe("CambioEstadoPublicacion", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
  });

  it("publica ahora y enseña el estado y la fecha que devuelve la API", async () => {
    responderCon("PUBLICADA", "2026-12-17T12:00:00.000Z");
    const usuario = userEvent.setup();
    pintar();

    await usuario.click(screen.getByRole("button", { name: "Publicar ahora" }));

    expect(await screen.findByText("Publicación publicada.")).toBeInTheDocument();
    expect(screen.getByText("Publicada")).toBeInTheDocument();
    expect(screen.getByText(/Publicada el 17 de diciembre de 2026/)).toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledWith(
      "http://api.prueba/api/v1/publicaciones/5",
      expect.objectContaining({ method: "PATCH" }),
    );
    expect(cuerposEnviados()).toEqual([{ estado: "PUBLICADA" }]);
    expect(screen.queryByRole("button", { name: "Publicar ahora" })).not.toBeInTheDocument();
  });

  it("muestra el aviso de la API cuando no hay imagen (409)", async () => {
    fetchFalso.mockResolvedValue(
      respuestaFalsa(409, {
        error: {
          codigo: "SIN_IMAGEN",
          mensaje: "No se puede publicar ni programar sin imagen",
        },
      }),
    );
    const usuario = userEvent.setup();
    pintar();

    await usuario.click(screen.getByRole("button", { name: "Publicar ahora" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se puede publicar ni programar sin imagen",
    );
    expect(screen.getByText("Borrador")).toBeInTheDocument();
  });

  it("no programa sin elegir un día", async () => {
    const usuario = userEvent.setup();
    pintar();

    await usuario.click(screen.getByRole("button", { name: "Programar" }));

    expect(screen.getByRole("alert")).toHaveTextContent("Elige el día de publicación");
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("no programa para un día que ya ha pasado", async () => {
    const usuario = userEvent.setup();
    pintar();

    fireEvent.change(screen.getByLabelText("Programar para el día"), {
      target: { value: "2020-01-01" },
    });
    await usuario.click(screen.getByRole("button", { name: "Programar" }));

    expect(screen.getByRole("alert")).toHaveTextContent(
      "El día de publicación tiene que ser posterior a hoy",
    );
    expect(fetchFalso).not.toHaveBeenCalled();
  });

  it("programa para un día futuro y lo enseña", async () => {
    responderCon("PROGRAMADA", "2099-01-01T00:00:00.000Z");
    const usuario = userEvent.setup();
    pintar();

    fireEvent.change(screen.getByLabelText("Programar para el día"), {
      target: { value: "2099-01-01" },
    });
    await usuario.click(screen.getByRole("button", { name: "Programar" }));

    expect(await screen.findByText("Publicación programada.")).toBeInTheDocument();
    expect(screen.getByText("Se publica el 1 de enero de 2099")).toBeInTheDocument();
    expect(cuerposEnviados()).toEqual([{ estado: "PROGRAMADA", fechaPublicacion: "2099-01-01" }]);
    expect(screen.getByRole("button", { name: "Cambiar día" })).toBeInTheDocument();
  });

  it("vuelve a borrador una publicación publicada", async () => {
    responderCon("BORRADOR", null);
    const usuario = userEvent.setup();
    pintar("PUBLICADA", "2026-12-17T12:00:00.000Z");

    await usuario.click(screen.getByRole("button", { name: "Pasar a borrador" }));

    expect(await screen.findByText("La publicación vuelve a ser un borrador.")).toBeInTheDocument();
    expect(screen.getByText("Borrador")).toBeInTheDocument();
    expect(screen.queryByText(/Publicada el/)).not.toBeInTheDocument();
    expect(cuerposEnviados()).toEqual([{ estado: "BORRADOR" }]);
  });
});
