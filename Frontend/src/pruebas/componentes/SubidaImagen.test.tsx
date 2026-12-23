/**
 * SubidaImagen.test.tsx
 * Pruebas de la subida de imagen: avisos, comprobación previa, vista previa y subida.
 */

import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";

import SubidaImagen from "../../componentes/SubidaImagen";
import { TAMANO_MAXIMO_IMAGEN } from "../../config/constantes";
import { ErrorApi } from "../../utilidades/error-api";

const alSubir = vi.fn();

function crearImagen() {
  return new File(["contenido"], "foto.png", { type: "image/png" });
}

function pintar(imagenActual: string | null = null) {
  render(<SubidaImagen imagenActual={imagenActual} alSubir={alSubir} />);
}

describe("SubidaImagen", () => {
  beforeEach(() => {
    alSubir.mockReset();
    // jsdom no trae estas dos funciones del navegador, que crean la vista previa.
    URL.createObjectURL = vi.fn(() => "blob:vista-previa");
    URL.revokeObjectURL = vi.fn();
  });

  it("avisa de que no tiene imagen y no deja subir nada", () => {
    pintar();

    expect(
      screen.getByText("Todavía no tiene imagen. Hace falta una para publicarla."),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Subir imagen" })).toBeDisabled();
  });

  it("enseña la imagen que ya tiene", () => {
    pintar("publicaciones/foto.png");

    expect(screen.getByRole("img", { name: "Imagen de la publicación" })).toHaveAttribute(
      "src",
      "http://api.prueba/uploads/publicaciones/foto.png",
    );
  });

  it("rechaza un fichero que no es una imagen admitida", async () => {
    // Sin applyAccept, el selector deja pasar el fichero, como cuando se elige "Todos los archivos".
    const usuario = userEvent.setup({ applyAccept: false });
    pintar();

    await usuario.upload(
      screen.getByLabelText(/Elegir imagen/),
      new File(["x"], "documento.pdf", { type: "application/pdf" }),
    );

    expect(screen.getByRole("alert")).toHaveTextContent("Solo se admiten imágenes JPG, PNG o WEBP");
    expect(screen.getByRole("button", { name: "Subir imagen" })).toBeDisabled();
  });

  it("rechaza una imagen que pesa más del máximo", async () => {
    const usuario = userEvent.setup();
    pintar();

    await usuario.upload(
      screen.getByLabelText(/Elegir imagen/),
      new File([new Uint8Array(TAMANO_MAXIMO_IMAGEN + 1)], "grande.png", { type: "image/png" }),
    );

    expect(screen.getByRole("alert")).toHaveTextContent("La imagen no puede pesar más de 2 MB");
    expect(alSubir).not.toHaveBeenCalled();
  });

  it("enseña la vista previa, sube la imagen y deja la nueva", async () => {
    alSubir.mockResolvedValue("publicaciones/nueva.png");
    const usuario = userEvent.setup();
    const fichero = crearImagen();
    pintar();

    await usuario.upload(screen.getByLabelText(/Elegir imagen/), fichero);

    expect(screen.getByRole("img", { name: "Vista previa de la nueva imagen" })).toHaveAttribute(
      "src",
      "blob:vista-previa",
    );

    await usuario.click(screen.getByRole("button", { name: "Subir imagen" }));

    expect(await screen.findByText("Imagen guardada.")).toBeInTheDocument();
    expect(alSubir).toHaveBeenCalledWith(fichero);
    expect(await screen.findByRole("img", { name: "Imagen de la publicación" })).toHaveAttribute(
      "src",
      "http://api.prueba/uploads/publicaciones/nueva.png",
    );
  });

  it("muestra el mensaje de la API cuando la subida falla", async () => {
    alSubir.mockRejectedValue(
      new ErrorApi(422, "IMAGEN_NO_VALIDA", "Solo se admiten JPG, PNG o WEBP"),
    );
    const usuario = userEvent.setup();
    pintar();

    await usuario.upload(screen.getByLabelText(/Elegir imagen/), crearImagen());
    await usuario.click(screen.getByRole("button", { name: "Subir imagen" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Solo se admiten JPG, PNG o WEBP");
  });
});
