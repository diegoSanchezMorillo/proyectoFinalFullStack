/**
 * ComentariosGestion.test.tsx
 * Pruebas de la moderación de comentarios: listado por estado, aprobar y rechazar, errores y
 * permisos de borrado. fetch está simulado: la lista vive en una variable que el PATCH y el
 * DELETE modifican, y el listado la filtra por el estado que lleva la URL.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ProveedorSesion from "../../../contextos/ProveedorSesion";
import ComentariosGestion from "../../../paginas/panel/ComentariosGestion";
import type { ComentarioModeracion } from "../../../tipos/comentario";
import type { Rol } from "../../../tipos/usuario";
import { crearComentarioModeracion } from "../../datos-prueba";
import { respuestaFalsa } from "../../respuesta-falsa";
import { guardarSesionDePrueba } from "../../sesion-prueba";

const fetchFalso = vi.fn();

// Lista que devuelve la API falsa; los tests la rellenan y las peticiones la modifican.
let comentarios: ComentarioModeracion[] = [];

// Si es true, moderar responde con un 404.
let moderacionFalla = false;

function simularApiModeracion() {
  fetchFalso.mockImplementation(async (url: string, opciones: RequestInit) => {
    if (opciones.method === "PATCH") {
      if (moderacionFalla) {
        return respuestaFalsa(404, {
          error: { codigo: "NO_ENCONTRADO", mensaje: "El comentario no existe" },
        });
      }
      const { estado } = JSON.parse(String(opciones.body)) as {
        estado: ComentarioModeracion["estado"];
      };
      comentarios = comentarios.map((comentario) =>
        url.includes(`/${comentario.id}/`) ? { ...comentario, estado } : comentario,
      );
      return respuestaFalsa(200, { datos: {}, mensaje: "Comentario moderado" });
    }

    if (opciones.method === "DELETE") {
      comentarios = comentarios.filter((comentario) => !url.endsWith(`/${comentario.id}`));
      return respuestaFalsa(204);
    }

    // El listado: solo los del estado que pide la URL.
    const estado = new URL(url).searchParams.get("estado");
    const filtrados = comentarios.filter((comentario) => comentario.estado === estado);
    return respuestaFalsa(200, {
      datos: filtrados,
      meta: { pagina: 1, limite: 10, total: filtrados.length },
    });
  });
}

function pintarPagina(rol: Rol, ruta = "/panel/comentarios") {
  guardarSesionDePrueba(rol);
  render(
    <MemoryRouter initialEntries={[ruta]}>
      <ProveedorSesion>
        <ComentariosGestion />
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

// Peticiones de un método que ha hecho la página.
function peticiones(metodo: string) {
  return fetchFalso.mock.calls.filter(([, opciones]) => opciones.method === metodo);
}

describe("ComentariosGestion", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
    simularApiModeracion();
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
    localStorage.clear();
    comentarios = [];
    moderacionFalla = false;
  });

  it("lista los pendientes con su autor y el enlace a su contenido", async () => {
    comentarios = [
      crearComentarioModeracion(1, "Quiero apuntarme al curso"),
      crearComentarioModeracion(2, "¿Hay plazas libres?", {
        publicacion: null,
        convocatoria: { id: 7, titulo: "Curso de móvil" },
      }),
    ];

    pintarPagina("EDITOR");

    expect(await screen.findByText("Quiero apuntarme al curso")).toBeInTheDocument();
    expect(screen.getByText("¿Hay plazas libres?")).toBeInTheDocument();
    expect(screen.getAllByText(/Por Vecina de Estepa/)).toHaveLength(2);
    expect(screen.getByRole("link", { name: "Charla de comercio" })).toHaveAttribute(
      "href",
      "/publicaciones/18",
    );
    expect(screen.getByRole("link", { name: "Curso de móvil" })).toHaveAttribute(
      "href",
      "/convocatorias/7",
    );
    expect(screen.getByRole("button", { name: "Pendiente de revisión" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    expect(fetchFalso).toHaveBeenCalledWith(
      expect.stringContaining("estado=PENDIENTE"),
      expect.anything(),
    );
    expect(screen.getAllByRole("button", { name: "Aprobar" })).toHaveLength(2);
    expect(screen.getAllByRole("button", { name: "Rechazar" })).toHaveLength(2);
  });

  it("avisa cuando no hay comentarios pendientes", async () => {
    pintarPagina("EDITOR");

    expect(
      await screen.findByText("No hay comentarios pendientes de revisión."),
    ).toBeInTheDocument();
  });

  it("si el estado de la URL no vale, pide los pendientes", async () => {
    pintarPagina("EDITOR", "/panel/comentarios?estado=INVENTADO");

    await screen.findByText("No hay comentarios pendientes de revisión.");
    expect(fetchFalso).toHaveBeenCalledWith(
      expect.stringContaining("estado=PENDIENTE"),
      expect.anything(),
    );
  });

  it("en los aprobados enseña quién los moderó y solo ofrece rechazarlos", async () => {
    comentarios = [
      crearComentarioModeracion(3, "Comentario ya aprobado", {
        estado: "APROBADO",
        moderador: { id: 3, nombre: "Editora" },
        moderadoEn: "2026-12-19T12:00:00.000Z",
      }),
    ];
    const usuario = userEvent.setup();
    pintarPagina("EDITOR");

    await usuario.click(await screen.findByRole("button", { name: "Aprobado" }));

    expect(await screen.findByText("Comentario ya aprobado")).toBeInTheDocument();
    expect(screen.getByText(/Moderado por Editora/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Aprobar" })).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Rechazar" })).toBeInTheDocument();
  });

  it("al aprobar un pendiente, la fila sale de la lista", async () => {
    comentarios = [crearComentarioModeracion(1, "Quiero apuntarme al curso")];
    const usuario = userEvent.setup();
    pintarPagina("EDITOR");

    await usuario.click(await screen.findByRole("button", { name: "Aprobar" }));

    expect(
      await screen.findByText("No hay comentarios pendientes de revisión."),
    ).toBeInTheDocument();
    const envio = peticiones("PATCH")[0];
    expect(envio[0]).toBe("http://api.prueba/api/v1/comentarios/1/estado");
    expect(JSON.parse(envio[1].body)).toEqual({ estado: "APROBADO" });
  });

  it("al rechazar un pendiente, envía el estado RECHAZADO", async () => {
    comentarios = [crearComentarioModeracion(1, "Quiero apuntarme al curso")];
    const usuario = userEvent.setup();
    pintarPagina("EDITOR");

    await usuario.click(await screen.findByRole("button", { name: "Rechazar" }));

    await screen.findByText("No hay comentarios pendientes de revisión.");
    expect(JSON.parse(peticiones("PATCH")[0][1].body)).toEqual({ estado: "RECHAZADO" });
  });

  it("si la API falla al moderar, el error sale en la fila y el comentario sigue", async () => {
    comentarios = [crearComentarioModeracion(1, "Quiero apuntarme al curso")];
    moderacionFalla = true;
    const usuario = userEvent.setup();
    pintarPagina("EDITOR");

    await usuario.click(await screen.findByRole("button", { name: "Aprobar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("El comentario no existe");
    expect(screen.getByText("Quiero apuntarme al curso")).toBeInTheDocument();
  });

  it("el EDITOR no puede borrar", async () => {
    comentarios = [crearComentarioModeracion(1, "Quiero apuntarme al curso")];

    pintarPagina("EDITOR");

    await screen.findByText("Quiero apuntarme al curso");
    expect(screen.queryByRole("button", { name: "Borrar" })).not.toBeInTheDocument();
  });

  it("el ADMIN borra un comentario solo después de confirmar", async () => {
    comentarios = [crearComentarioModeracion(1, "Quiero apuntarme al curso")];
    const usuario = userEvent.setup();
    pintarPagina("ADMIN");

    await usuario.click(await screen.findByRole("button", { name: "Borrar" }));

    expect(screen.getByText("¿Seguro?")).toBeInTheDocument();
    expect(peticiones("DELETE")).toHaveLength(0);

    await usuario.click(screen.getByRole("button", { name: "Sí, borrar" }));

    expect(
      await screen.findByText("No hay comentarios pendientes de revisión."),
    ).toBeInTheDocument();
    expect(peticiones("DELETE")[0][0]).toBe("http://api.prueba/api/v1/comentarios/1");
  });
});
