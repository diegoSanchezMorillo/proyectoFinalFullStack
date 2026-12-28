/**
 * destino-comentario.test.ts
 * Pruebas de a qué contenido lleva un comentario.
 */

import { describe, expect, it } from "vitest";

import { destinoDeComentario } from "../../utilidades/destino-comentario";
import { crearComentarioPropio } from "../datos-prueba";

describe("destinoDeComentario", () => {
  it("lleva a la publicación cuando el comentario es de una publicación", () => {
    const comentario = crearComentarioPropio(1, "Texto");

    expect(destinoDeComentario(comentario)).toEqual({
      ruta: "/publicaciones/18",
      titulo: "Charla de comercio",
    });
  });

  it("lleva a la convocatoria cuando el comentario es de una convocatoria", () => {
    const comentario = crearComentarioPropio(1, "Texto", {
      publicacion: null,
      convocatoria: { id: 7, titulo: "Curso de móvil" },
    });

    expect(destinoDeComentario(comentario)).toEqual({
      ruta: "/convocatorias/7",
      titulo: "Curso de móvil",
    });
  });

  it("devuelve null si no se sabe de qué contenido es", () => {
    const comentario = crearComentarioPropio(1, "Texto", { publicacion: null });

    expect(destinoDeComentario(comentario)).toBeNull();
  });
});
