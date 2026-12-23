/**
 * SeccionComentarios.test.tsx
 * Pruebas de la sección de comentarios: lista, formulario, validación, envío y errores de la
 * API. fetch está simulado: no se hace ninguna petición real.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import SeccionComentarios from "../../componentes/SeccionComentarios";
import ProveedorSesion from "../../contextos/ProveedorSesion";
import type { Comentario } from "../../tipos/comentario";
import { crearComentario } from "../datos-prueba";
import { respuestaFalsa } from "../respuesta-falsa";
import { guardarSesionDePrueba } from "../sesion-prueba";

const fetchFalso = vi.fn();

// Responde a la lista de comentarios y, cuando se envía uno, con lo que diga `envio`.
function simularComentarios(comentarios: Comentario[], envio?: () => Response) {
  fetchFalso.mockImplementation(async (_url: string, opciones: RequestInit) => {
    if (opciones.method === "POST") {
      return envio
        ? envio()
        : respuestaFalsa(201, { datos: crearComentario(30, "Nuevo"), mensaje: "Enviado" });
    }

    return respuestaFalsa(200, {
      datos: comentarios,
      meta: { pagina: 1, limite: 10, total: comentarios.length },
    });
  });
}

// Peticiones POST que ha hecho la página.
function envios() {
  return fetchFalso.mock.calls.filter(([, opciones]) => opciones.method === "POST");
}

function pintarSeccion(cerrada = false) {
  render(
    <MemoryRouter>
      <ProveedorSesion>
        <SeccionComentarios tipo="convocatoria" id={20} cerrada={cerrada} />
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

describe("SeccionComentarios", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
    localStorage.clear();
  });

  it("muestra los comentarios aprobados y pide los de la convocatoria", async () => {
    simularComentarios([
      crearComentario(1, "Muy útil el curso"),
      crearComentario(2, "¿Hay plazas?", { autor: { id: 3, nombre: "Marta" } }),
    ]);

    pintarSeccion();

    expect(await screen.findByText("Muy útil el curso")).toBeInTheDocument();
    expect(screen.getByText("¿Hay plazas?")).toBeInTheDocument();
    expect(screen.getByText("Vecina de Estepa")).toBeInTheDocument();
    expect(screen.getByText("Marta")).toBeInTheDocument();
    expect(fetchFalso).toHaveBeenCalledWith(
      expect.stringContaining("convocatoriaId=20"),
      expect.anything(),
    );
  });

  it("avisa cuando todavía no hay comentarios", async () => {
    simularComentarios([]);

    pintarSeccion();

    expect(await screen.findByText("Todavía no hay comentarios.")).toBeInTheDocument();
  });

  it("sin sesión ofrece iniciar sesión en vez del formulario", async () => {
    simularComentarios([]);

    pintarSeccion();

    await screen.findByText("Todavía no hay comentarios.");
    expect(screen.getByRole("link", { name: "Inicia sesión" })).toHaveAttribute("href", "/login");
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });

  it("no envía un comentario demasiado corto y avisa en el campo", async () => {
    guardarSesionDePrueba();
    simularComentarios([]);
    const usuario = userEvent.setup();

    pintarSeccion();
    await screen.findByText("Todavía no hay comentarios.");
    await usuario.type(screen.getByRole("textbox", { name: "Tu comentario" }), "a");
    await usuario.click(screen.getByRole("button", { name: "Enviar comentario" }));

    expect(
      await screen.findByText("El comentario debe tener al menos 2 caracteres"),
    ).toBeInTheDocument();
    expect(envios()).toHaveLength(0);
  });

  it("envía el comentario, vacía el campo y avisa de que queda pendiente", async () => {
    guardarSesionDePrueba();
    simularComentarios([]);
    const usuario = userEvent.setup();

    pintarSeccion();
    await screen.findByText("Todavía no hay comentarios.");
    const campo = screen.getByRole("textbox", { name: "Tu comentario" });
    await usuario.type(campo, "Gracias por la información");
    await usuario.click(screen.getByRole("button", { name: "Enviar comentario" }));

    expect(await screen.findByText(/Comentario enviado/)).toBeInTheDocument();
    expect(campo).toHaveValue("");
    expect(envios()).toHaveLength(1);
    expect(JSON.parse(envios()[0][1].body)).toEqual({
      contenido: "Gracias por la información",
      convocatoriaId: 20,
    });
  });

  it("muestra el mensaje de la API cuando la convocatoria está cerrada (409)", async () => {
    guardarSesionDePrueba();
    simularComentarios([], () =>
      respuestaFalsa(409, {
        error: { codigo: "CONVOCATORIA_CERRADA", mensaje: "La convocatoria está cerrada" },
      }),
    );
    const usuario = userEvent.setup();

    pintarSeccion();
    await screen.findByText("Todavía no hay comentarios.");
    await usuario.type(screen.getByRole("textbox", { name: "Tu comentario" }), "Hola a todos");
    await usuario.click(screen.getByRole("button", { name: "Enviar comentario" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("La convocatoria está cerrada");
  });

  it("muestra el mensaje de la API cuando se supera el límite por hora (429)", async () => {
    guardarSesionDePrueba();
    simularComentarios([], () =>
      respuestaFalsa(429, {
        error: { codigo: "DEMASIADOS_COMENTARIOS", mensaje: "Has superado el límite por hora" },
      }),
    );
    const usuario = userEvent.setup();

    pintarSeccion();
    await screen.findByText("Todavía no hay comentarios.");
    await usuario.type(screen.getByRole("textbox", { name: "Tu comentario" }), "Hola a todos");
    await usuario.click(screen.getByRole("button", { name: "Enviar comentario" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Has superado el límite por hora");
  });

  it("en una convocatoria cerrada no hay formulario y se avisa", async () => {
    guardarSesionDePrueba();
    simularComentarios([]);

    pintarSeccion(true);

    expect(
      await screen.findByText("La convocatoria está cerrada y ya no admite comentarios."),
    ).toBeInTheDocument();
    expect(screen.queryByRole("textbox")).not.toBeInTheDocument();
  });
});
