/**
 * GestionCatalogo.test.tsx
 * Pruebas de la gestión de un catálogo (categorías o localidades): listado, añadir, renombrar
 * en la fila, errores de la API y permisos de borrado. fetch está simulado: la lista vive en
 * una variable que el POST, el PUT y el DELETE modifican.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import ProveedorSesion from "../../../contextos/ProveedorSesion";
import GestionCatalogo from "../../../paginas/panel/GestionCatalogo";
import type { ElementoCatalogo, RutaCatalogo } from "../../../tipos/catalogo";
import type { Rol } from "../../../tipos/usuario";
import { respuestaFalsa } from "../../respuesta-falsa";
import { guardarSesionDePrueba } from "../../sesion-prueba";

const fetchFalso = vi.fn();

// Lista que devuelve la API falsa; los tests la rellenan y las peticiones la modifican.
let elementos: ElementoCatalogo[] = [];
let siguienteId = 100;

// Si tiene valor, crear, renombrar y borrar responden con este error 409.
let fallo: { codigo: string; mensaje: string } | null = null;

function simularApiCatalogo() {
  fetchFalso.mockImplementation(async (url: string, opciones: RequestInit) => {
    const metodo = opciones.method;

    if (fallo && (metodo === "POST" || metodo === "PUT" || metodo === "DELETE")) {
      return respuestaFalsa(409, { error: fallo });
    }

    if (metodo === "POST") {
      const { nombre } = JSON.parse(String(opciones.body)) as { nombre: string };
      const nuevo = { id: siguienteId++, nombre };
      elementos = [...elementos, nuevo];
      return respuestaFalsa(201, { datos: nuevo, mensaje: "Creado" });
    }

    if (metodo === "PUT") {
      const { nombre } = JSON.parse(String(opciones.body)) as { nombre: string };
      elementos = elementos.map((elemento) =>
        url.endsWith(`/${elemento.id}`) ? { ...elemento, nombre } : elemento,
      );
      return respuestaFalsa(200, { datos: {}, mensaje: "Actualizado" });
    }

    if (metodo === "DELETE") {
      elementos = elementos.filter((elemento) => !url.endsWith(`/${elemento.id}`));
      return respuestaFalsa(204);
    }

    return respuestaFalsa(200, {
      datos: elementos,
      meta: { pagina: 1, limite: 10, total: elementos.length },
    });
  });
}

// Por defecto, la pestaña de categorías.
function pintarPagina(
  rol: Rol,
  ruta: RutaCatalogo = "/categorias",
  titulo = "Categorías",
  singular = "categoría",
) {
  guardarSesionDePrueba(rol);
  render(
    <MemoryRouter initialEntries={[`/panel${ruta}`]}>
      <ProveedorSesion>
        <GestionCatalogo ruta={ruta} titulo={titulo} singular={singular} />
      </ProveedorSesion>
    </MemoryRouter>,
  );
}

// Peticiones de un método que ha hecho la página.
function peticiones(metodo: string) {
  return fetchFalso.mock.calls.filter(([, opciones]) => opciones.method === metodo);
}

describe("GestionCatalogo", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
    simularApiCatalogo();
  });

  afterEach(() => {
    fetchFalso.mockReset();
    vi.unstubAllGlobals();
    localStorage.clear();
    elementos = [];
    siguienteId = 100;
    fallo = null;
  });

  it("lista los elementos del catálogo con su botón de renombrar", async () => {
    elementos = [
      { id: 1, nombre: "Comercio local" },
      { id: 2, nombre: "Formación digital" },
    ];

    pintarPagina("EDITOR");

    expect(await screen.findByText("Comercio local")).toBeInTheDocument();
    expect(screen.getByText("Formación digital")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Categorías" })).toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: "Renombrar" })).toHaveLength(2);
    const peticion = String(fetchFalso.mock.calls[0][0]);
    expect(peticion).toContain("/categorias?");
    expect(peticion).toContain("pagina=1");
    expect(peticion).toContain("limite=10");
  });

  it("avisa cuando el catálogo está vacío", async () => {
    pintarPagina("EDITOR");

    expect(await screen.findByText("Todavía no hay categorías.")).toBeInTheDocument();
  });

  it("añade un elemento, avisa, vacía el campo y lo muestra en la lista", async () => {
    const usuario = userEvent.setup();
    pintarPagina("EDITOR");

    await usuario.type(await screen.findByLabelText("Nueva categoría"), "Pruebas");
    await usuario.click(screen.getByRole("button", { name: "Añadir" }));

    expect(await screen.findByText('Se ha añadido "Pruebas".')).toBeInTheDocument();
    expect(await screen.findByText("Pruebas")).toBeInTheDocument();
    expect(screen.getByLabelText("Nueva categoría")).toHaveValue("");
    const envio = peticiones("POST")[0];
    expect(envio[0]).toBe("http://api.prueba/api/v1/categorias");
    expect(JSON.parse(envio[1].body)).toEqual({ nombre: "Pruebas" });
  });

  it("no envía nada y avisa si el nombre es demasiado corto", async () => {
    const usuario = userEvent.setup();
    pintarPagina("EDITOR");

    await usuario.type(await screen.findByLabelText("Nueva categoría"), "a");
    await usuario.click(screen.getByRole("button", { name: "Añadir" }));

    expect(screen.getByText("El nombre debe tener al menos 2 caracteres")).toBeInTheDocument();
    expect(screen.getByLabelText("Nueva categoría")).toHaveAttribute("aria-invalid", "true");
    expect(peticiones("POST")).toHaveLength(0);
  });

  it("si el nombre está repetido, enseña el error de la API y conserva el texto", async () => {
    fallo = { codigo: "CATEGORIA_DUPLICADA", mensaje: "Ya existe una categoría con ese nombre" };
    const usuario = userEvent.setup();
    pintarPagina("EDITOR");

    await usuario.type(await screen.findByLabelText("Nueva categoría"), "Comercio local");
    await usuario.click(screen.getByRole("button", { name: "Añadir" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Ya existe una categoría con ese nombre",
    );
    expect(screen.getByLabelText("Nueva categoría")).toHaveValue("Comercio local");
    expect(screen.queryByText(/Se ha añadido/)).not.toBeInTheDocument();
  });

  it("renombra un elemento en su misma fila", async () => {
    elementos = [{ id: 1, nombre: "Comercio local" }];
    const usuario = userEvent.setup();
    pintarPagina("EDITOR");

    await usuario.click(await screen.findByRole("button", { name: "Renombrar" }));
    const campo = screen.getByLabelText("Nuevo nombre de Comercio local");
    expect(campo).toHaveValue("Comercio local");
    await usuario.clear(campo);
    await usuario.type(campo, "Comercio");
    await usuario.click(screen.getByRole("button", { name: "Guardar" }));

    expect(
      await screen.findByText('Se ha renombrado "Comercio local" como "Comercio".'),
    ).toBeInTheDocument();
    expect(await screen.findByText("Comercio")).toBeInTheDocument();
    expect(screen.queryByLabelText("Nuevo nombre de Comercio local")).not.toBeInTheDocument();
    const envio = peticiones("PUT")[0];
    expect(envio[0]).toBe("http://api.prueba/api/v1/categorias/1");
    expect(JSON.parse(envio[1].body)).toEqual({ nombre: "Comercio" });
  });

  it("cancelar el renombrado deja el nombre como estaba y no envía nada", async () => {
    elementos = [{ id: 1, nombre: "Comercio local" }];
    const usuario = userEvent.setup();
    pintarPagina("EDITOR");

    await usuario.click(await screen.findByRole("button", { name: "Renombrar" }));
    await usuario.click(screen.getByRole("button", { name: "Cancelar" }));

    expect(screen.getByText("Comercio local")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Renombrar" })).toBeInTheDocument();
    expect(peticiones("PUT")).toHaveLength(0);
  });

  it("en la pestaña de localidades trabaja contra la ruta de localidades", async () => {
    elementos = [{ id: 21, nombre: "Estepa" }];
    const usuario = userEvent.setup();
    pintarPagina("EDITOR", "/localidades", "Localidades", "localidad");

    expect(await screen.findByText("Estepa")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Localidades" })).toBeInTheDocument();
    await usuario.type(screen.getByLabelText("Nueva localidad"), "Algámitas");
    await usuario.click(screen.getByRole("button", { name: "Añadir" }));

    await screen.findByText('Se ha añadido "Algámitas".');
    expect(peticiones("POST")[0][0]).toBe("http://api.prueba/api/v1/localidades");
  });

  it("el EDITOR no puede borrar", async () => {
    elementos = [{ id: 1, nombre: "Comercio local" }];

    pintarPagina("EDITOR");

    await screen.findByText("Comercio local");
    expect(screen.queryByRole("button", { name: "Borrar" })).not.toBeInTheDocument();
  });

  it("el ADMIN borra un elemento solo después de confirmar", async () => {
    elementos = [{ id: 1, nombre: "Comercio local" }];
    const usuario = userEvent.setup();
    pintarPagina("ADMIN");

    await usuario.click(await screen.findByRole("button", { name: "Borrar" }));

    expect(screen.getByText("¿Seguro?")).toBeInTheDocument();
    expect(peticiones("DELETE")).toHaveLength(0);

    await usuario.click(screen.getByRole("button", { name: "Sí, borrar" }));

    expect(await screen.findByText('Se ha borrado "Comercio local".')).toBeInTheDocument();
    expect(await screen.findByText("Todavía no hay categorías.")).toBeInTheDocument();
    expect(peticiones("DELETE")[0][0]).toBe("http://api.prueba/api/v1/categorias/1");
  });

  it("si tiene contenido, la API no deja borrarlo y el elemento sigue en la lista", async () => {
    elementos = [{ id: 1, nombre: "Comercio local" }];
    fallo = {
      codigo: "CATEGORIA_CON_CONTENIDO",
      mensaje: "No se puede borrar una categoría que tiene publicaciones o convocatorias",
    };
    const usuario = userEvent.setup();
    pintarPagina("ADMIN");

    await usuario.click(await screen.findByRole("button", { name: "Borrar" }));
    await usuario.click(screen.getByRole("button", { name: "Sí, borrar" }));

    expect(await screen.findByRole("alert")).toHaveTextContent(
      "No se puede borrar una categoría que tiene publicaciones o convocatorias",
    );
    expect(screen.getByText("Comercio local")).toBeInTheDocument();
  });
});
