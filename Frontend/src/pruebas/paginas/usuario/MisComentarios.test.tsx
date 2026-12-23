/**
 * MisComentarios.test.tsx
 * Pruebas de la página de comentarios propios: estados, enlaces, editar y borrar.
 * fetch está simulado: la lista vive en una variable que el PATCH y el DELETE modifican.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import MisComentarios from "../../../paginas/usuario/MisComentarios";
import type { ComentarioPropio } from "../../../tipos/comentario";
import { crearComentarioPropio } from "../../datos-prueba";
import { respuestaFalsa } from "../../respuesta-falsa";

const fetchFalso = vi.fn();

// Lista que devuelve la API falsa; los tests la rellenan y las peticiones la modifican.
let comentarios: ComentarioPropio[] = [];

function simularApiComentarios() {
  fetchFalso.mockImplementation(async (url: string, opciones: RequestInit) => {
    if (opciones.method === "PATCH") {
      const { contenido } = JSON.parse(String(opciones.body)) as { contenido: string };
      comentarios = comentarios.map((comentario) =>
        url.endsWith(`/${comentario.id}`)
          ? { ...comentario, contenido, estado: "PENDIENTE" }
          : comentario,
      );
      return respuestaFalsa(200, { datos: {}, mensaje: "Comentario actualizado" });
    }

    if (opciones.method === "DELETE") {
      comentarios = comentarios.filter((comentario) => !url.endsWith(`/${comentario.id}`));
      return respuestaFalsa(204);
    }

    return respuestaFalsa(200, {
      datos: comentarios,
      meta: { pagina: 1, limite: 10, total: comentarios.length },
    });
  });
}

// Peticiones de un método que ha hecho la página.
function peticiones(metodo: string) {
  return fetchFalso.mock.calls.filter(([, opciones]) => opciones.method === metodo);
}

function pintarPagina() {
  render(
    <MemoryRouter>
      <MisComentarios />
    </MemoryRouter>,
  );
}

describe("MisComentarios", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
    simularApiComentarios();
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
    comentarios = [];
  });

  it("muestra cada comentario con su estado y el enlace a su contenido", async () => {
    comentarios = [
      crearComentarioPropio(1, "Comentario pendiente"),
      crearComentarioPropio(2, "Comentario aprobado", {
        estado: "APROBADO",
        publicacion: { id: 19, titulo: "Ayudas al comercio" },
      }),
      crearComentarioPropio(3, "Comentario rechazado", {
        estado: "RECHAZADO",
        publicacion: null,
        convocatoria: { id: 20, titulo: "Curso de móvil" },
      }),
    ];

    pintarPagina();

    expect(await screen.findByText("Comentario pendiente")).toBeInTheDocument();
    expect(screen.getByText("Pendiente de revisión")).toBeInTheDocument();
    expect(screen.getByText("Aprobado")).toBeInTheDocument();
    expect(screen.getByText("Rechazado")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Charla de comercio" })).toHaveAttribute(
      "href",
      "/publicaciones/18",
    );
    expect(screen.getByRole("link", { name: "Curso de móvil" })).toHaveAttribute(
      "href",
      "/convocatorias/20",
    );
  });

  it("avisa cuando todavía no se ha escrito ningún comentario", async () => {
    pintarPagina();

    expect(
      await screen.findByText("Todavía no has escrito ningún comentario."),
    ).toBeInTheDocument();
  });

  it("edita un comentario y vuelve a pedir la lista con el texto nuevo", async () => {
    comentarios = [crearComentarioPropio(5, "Texto original", { estado: "APROBADO" })];
    const usuario = userEvent.setup();

    pintarPagina();
    await screen.findByText("Texto original");
    await usuario.click(screen.getByRole("button", { name: "Editar" }));
    const campo = screen.getByRole("textbox", { name: "Texto del comentario" });
    await usuario.clear(campo);
    await usuario.type(campo, "Texto corregido");
    await usuario.click(screen.getByRole("button", { name: "Guardar" }));

    expect(await screen.findByText("Texto corregido")).toBeInTheDocument();
    expect(screen.getByText("Pendiente de revisión")).toBeInTheDocument();
    expect(peticiones("PATCH")[0][0]).toBe("http://api.prueba/api/v1/comentarios/5");
  });

  it("borra un comentario solo después de confirmar", async () => {
    comentarios = [crearComentarioPropio(5, "Texto original")];
    const usuario = userEvent.setup();

    pintarPagina();
    await screen.findByText("Texto original");
    await usuario.click(screen.getByRole("button", { name: "Borrar" }));

    expect(screen.getByText("¿Seguro que quieres borrarlo?")).toBeInTheDocument();
    expect(peticiones("DELETE")).toHaveLength(0);

    await usuario.click(screen.getByRole("button", { name: "Sí, borrar" }));

    expect(
      await screen.findByText("Todavía no has escrito ningún comentario."),
    ).toBeInTheDocument();
    expect(peticiones("DELETE")[0][0]).toBe("http://api.prueba/api/v1/comentarios/5");
  });

  it("no borra nada si se pulsa No en la confirmación", async () => {
    comentarios = [crearComentarioPropio(5, "Texto original")];
    const usuario = userEvent.setup();

    pintarPagina();
    await screen.findByText("Texto original");
    await usuario.click(screen.getByRole("button", { name: "Borrar" }));
    await usuario.click(screen.getByRole("button", { name: "No" }));

    expect(screen.getByText("Texto original")).toBeInTheDocument();
    expect(screen.queryByText("¿Seguro que quieres borrarlo?")).not.toBeInTheDocument();
    expect(peticiones("DELETE")).toHaveLength(0);
  });
});
