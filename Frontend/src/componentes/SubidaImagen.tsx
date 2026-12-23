/**
 * SubidaImagen.tsx
 * Imagen de una publicación: enseña la actual, deja elegir otra con vista previa y la sube.
 * Comprueba tipo y tamaño en el navegador. Recibe la función que sube el fichero y devuelve la
 * ruta de la imagen guardada.
 */

import { useEffect, useRef, useState, type ChangeEvent } from "react";

import { TAMANO_MAXIMO_IMAGEN_MB, TIPOS_IMAGEN } from "../config/constantes";
import { mensajeDeError } from "../utilidades/errores-formulario";
import { urlImagen } from "../utilidades/url-imagen";
import { errorDeImagen } from "../utilidades/validar-imagen";

type Props = {
  imagenActual: string | null;
  alSubir: (fichero: File) => Promise<string | null>;
};

function SubidaImagen({ imagenActual, alSubir }: Props) {
  const [imagen, setImagen] = useState(imagenActual);
  const [fichero, setFichero] = useState<File | null>(null);
  const [vistaPrevia, setVistaPrevia] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [guardada, setGuardada] = useState(false);
  const [subiendo, setSubiendo] = useState(false);
  const entrada = useRef<HTMLInputElement>(null);

  // La vista previa es una URL temporal del fichero elegido. Se crea al elegirlo y se libera
  // cuando se elige otro o el componente desaparece, para no dejar memoria ocupada.
  useEffect(() => {
    if (!fichero) {
      setVistaPrevia(null);
      return undefined;
    }

    const direccion = URL.createObjectURL(fichero);
    setVistaPrevia(direccion);
    return () => URL.revokeObjectURL(direccion);
  }, [fichero]);

  function alElegir(evento: ChangeEvent<HTMLInputElement>) {
    setGuardada(false);
    setError("");

    const elegido = evento.target.files?.[0];
    if (!elegido) {
      setFichero(null);
      return;
    }

    // Si no vale, se avisa y se vacía el selector.
    const problema = errorDeImagen(elegido);
    if (problema) {
      setError(problema);
      setFichero(null);
      evento.target.value = "";
      return;
    }

    setFichero(elegido);
  }

  async function subir() {
    if (!fichero) {
      return;
    }
    setError("");
    setSubiendo(true);

    try {
      // 1. Se sube y la API devuelve la ruta de la imagen guardada.
      setImagen(await alSubir(fichero));

      // 2. Se limpia la selección y se avisa.
      setFichero(null);
      if (entrada.current) {
        entrada.current.value = "";
      }
      setGuardada(true);
    } catch (fallo) {
      setError(mensajeDeError(fallo));
    } finally {
      setSubiendo(false);
    }
  }

  // La vista previa de la nueva tiene prioridad sobre la imagen que ya está guardada.
  const mostrada = vistaPrevia ?? urlImagen(imagen);

  return (
    <section className="mb-4" aria-labelledby="titulo-imagen">
      <h3 id="titulo-imagen" className="h5 mb-3">
        Imagen
      </h3>

      <div className="row g-3 align-items-start">
        <div className="col-12 col-md-5">
          {mostrada ? (
            <div className="ratio ratio-16x9">
              <img
                src={mostrada}
                className="rounded object-fit-cover"
                alt={vistaPrevia ? "Vista previa de la nueva imagen" : "Imagen de la publicación"}
              />
            </div>
          ) : (
            <p className="text-body-secondary mb-0">
              Todavía no tiene imagen. Hace falta una para publicarla.
            </p>
          )}
        </div>

        <div className="col-12 col-md-7">
          {guardada && (
            <div className="alert alert-success" role="status">
              Imagen guardada.
            </div>
          )}
          {error && (
            <div className="alert alert-danger" role="alert">
              {error}
            </div>
          )}

          <label htmlFor="imagen" className="form-label">
            Elegir imagen (JPG, PNG o WEBP, máximo {TAMANO_MAXIMO_IMAGEN_MB} MB)
          </label>
          <input
            id="imagen"
            ref={entrada}
            type="file"
            accept={TIPOS_IMAGEN.join(",")}
            className="form-control mb-3"
            onChange={alElegir}
          />
          <button
            type="button"
            className="btn btn-primary"
            disabled={!fichero || subiendo}
            onClick={subir}
          >
            {subiendo ? "Subiendo..." : "Subir imagen"}
          </button>
        </div>
      </div>
    </section>
  );
}

export default SubidaImagen;
