/**
 * CambioEstadoPublicacion.tsx
 * Estado de una publicación y los botones para cambiarlo: publicar ahora, programar para un
 * día futuro o volver a borrador. La API rechaza publicar o programar sin imagen (409) y las
 * fechas no válidas (422): el mensaje se muestra tal cual.
 */

import { useState } from "react";

import {
  editarPublicacion,
  type CambiosPublicacion,
} from "../servicios/publicaciones-gestion.servicio";
import type { EstadoPublicacion } from "../tipos/publicacion";
import { mensajeDeError } from "../utilidades/errores-formulario";
import { primerDiaProgramable, textoFechaPublicacion } from "../utilidades/fecha-publicacion";
import EtiquetaEstadoPublicacion from "./EtiquetaEstadoPublicacion";

type Props = {
  id: number;
  estadoInicial: EstadoPublicacion;
  fechaInicial: string | null;
};

function CambioEstadoPublicacion({ id, estadoInicial, fechaInicial }: Props) {
  const [estado, setEstado] = useState(estadoInicial);
  const [fechaPublicacion, setFechaPublicacion] = useState(fechaInicial);
  const [fechaElegida, setFechaElegida] = useState("");
  const [mensaje, setMensaje] = useState("");
  const [error, setError] = useState("");
  const [cambiando, setCambiando] = useState(false);

  const primerDia = primerDiaProgramable();

  // Envía el cambio a la API y deja en pantalla el estado y la fecha que devuelve.
  async function cambiar(cambios: CambiosPublicacion, textoExito: string) {
    setError("");
    setMensaje("");
    setCambiando(true);

    try {
      const actualizada = await editarPublicacion(id, cambios);
      setEstado(actualizada.estado);
      setFechaPublicacion(actualizada.fechaPublicacion);
      setMensaje(textoExito);
    } catch (fallo) {
      setError(mensajeDeError(fallo));
    } finally {
      setCambiando(false);
    }
  }

  function programar() {
    // La API también lo comprueba; aquí se avisa antes de molestarla.
    if (!fechaElegida) {
      setMensaje("");
      setError("Elige el día de publicación");
      return;
    }
    if (fechaElegida < primerDia) {
      setMensaje("");
      setError("El día de publicación tiene que ser posterior a hoy");
      return;
    }

    cambiar({ estado: "PROGRAMADA", fechaPublicacion: fechaElegida }, "Publicación programada.");
  }

  return (
    <section className="mb-4" aria-labelledby="titulo-estado">
      <h3 id="titulo-estado" className="h5 mb-3">
        Estado
      </h3>

      <p className="d-flex flex-wrap align-items-center gap-2">
        <EtiquetaEstadoPublicacion estado={estado} />
        {fechaPublicacion && (
          <span className="text-body-secondary">
            {estado === "PROGRAMADA" ? "Se publica el " : "Publicada el "}
            {textoFechaPublicacion(estado, fechaPublicacion)}
          </span>
        )}
      </p>

      {mensaje && (
        <div className="alert alert-success" role="status">
          {mensaje}
        </div>
      )}
      {error && (
        <div className="alert alert-danger" role="alert">
          {error}
        </div>
      )}

      <div className="d-flex flex-wrap gap-2 mb-3">
        {estado !== "PUBLICADA" && (
          <button
            type="button"
            className="btn btn-primary"
            disabled={cambiando}
            onClick={() => cambiar({ estado: "PUBLICADA" }, "Publicación publicada.")}
          >
            Publicar ahora
          </button>
        )}
        {estado !== "BORRADOR" && (
          <button
            type="button"
            className="btn btn-outline-secondary"
            disabled={cambiando}
            onClick={() =>
              cambiar({ estado: "BORRADOR" }, "La publicación vuelve a ser un borrador.")
            }
          >
            Pasar a borrador
          </button>
        )}
      </div>

      {estado !== "PUBLICADA" && (
        <div className="row g-2 align-items-end">
          <div className="col-12 col-sm-6 col-md-4">
            <label htmlFor="fecha-programada" className="form-label">
              Programar para el día
            </label>
            <input
              id="fecha-programada"
              type="date"
              className="form-control"
              min={primerDia}
              value={fechaElegida}
              onChange={(evento) => setFechaElegida(evento.target.value)}
            />
          </div>
          <div className="col-auto">
            <button
              type="button"
              className="btn btn-outline-primary"
              disabled={cambiando}
              onClick={programar}
            >
              {estado === "PROGRAMADA" ? "Cambiar día" : "Programar"}
            </button>
          </div>
        </div>
      )}
    </section>
  );
}

export default CambioEstadoPublicacion;
