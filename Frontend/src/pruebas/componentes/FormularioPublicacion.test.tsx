/**
 * FormularioPublicacion.test.tsx
 * Pruebas del formulario de publicaciones: validación, datos que entrega y errores de la API.
 * fetch está simulado: las categorías y las localidades salen de simularApi.
 */

import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

import FormularioPublicacion from "../../componentes/FormularioPublicacion";
import { ErrorApi } from "../../utilidades/error-api";
import { DATOS_FORMULARIO, rellenarFormulario } from "../formulario-publicacion";
import { simularApi } from "../simular-api";

const fetchFalso = vi.fn();
const alGuardar = vi.fn();

function pintar() {
  render(<FormularioPublicacion textoBoton="Crear publicación" alGuardar={alGuardar} />);
}

describe("FormularioPublicacion", () => {
  beforeEach(() => {
    vi.stubGlobal("fetch", fetchFalso);
    simularApi(fetchFalso, [], 10);
  });

  afterEach(() => {
    fetchFalso.mockReset();
    alGuardar.mockReset();
    vi.unstubAllGlobals();
  });

  it("no guarda y avisa en cada campo cuando está vacío", async () => {
    const usuario = userEvent.setup();
    pintar();

    await usuario.click(await screen.findByRole("button", { name: "Crear publicación" }));

    expect(screen.getByText("El título debe tener al menos 5 caracteres")).toBeInTheDocument();
    expect(screen.getByText("El resumen debe tener al menos 10 caracteres")).toBeInTheDocument();
    expect(screen.getByText("El contenido debe tener al menos 20 caracteres")).toBeInTheDocument();
    expect(screen.getByText("Elige al menos una localidad")).toBeInTheDocument();
    expect(screen.getByLabelText("Categoría")).toHaveAttribute("aria-invalid", "true");
    expect(alGuardar).not.toHaveBeenCalled();
  });

  it("entrega los datos con la categoría convertida a número", async () => {
    alGuardar.mockResolvedValue(undefined);
    const usuario = userEvent.setup();
    pintar();

    await rellenarFormulario(usuario);
    await usuario.click(screen.getByRole("button", { name: "Crear publicación" }));

    expect(await screen.findByText("Guardado correctamente.")).toBeInTheDocument();
    expect(alGuardar).toHaveBeenCalledWith({
      ...DATOS_FORMULARIO,
      categoriaId: 16,
      localidades: [21],
    });
  });

  it("muestra un error 422 de la API junto a su campo", async () => {
    alGuardar.mockRejectedValue(
      new ErrorApi(422, "VALIDACION", "Datos no válidos", [
        { campo: "titulo", mensaje: "El título ya existe" },
      ]),
    );
    const usuario = userEvent.setup();
    pintar();

    await rellenarFormulario(usuario);
    await usuario.click(screen.getByRole("button", { name: "Crear publicación" }));

    expect(await screen.findByText("El título ya existe")).toBeInTheDocument();
  });

  it("muestra cualquier otro error encima del formulario", async () => {
    alGuardar.mockRejectedValue(
      new ErrorApi(0, "SIN_CONEXION", "No se puede conectar con el servidor"),
    );
    const usuario = userEvent.setup();
    pintar();

    await rellenarFormulario(usuario);
    await usuario.click(screen.getByRole("button", { name: "Crear publicación" }));

    await waitFor(() =>
      expect(screen.getByRole("alert")).toHaveTextContent("No se puede conectar con el servidor"),
    );
  });
});
