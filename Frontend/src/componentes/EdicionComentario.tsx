/**
 * EdicionComentario.tsx
 * Formulario para cambiar el texto de un comentario propio. Al guardar, el comentario vuelve
 * a quedar pendiente de revisión, y el formulario lo avisa.
 */

import { useState, type ChangeEvent, type FormEvent } from "react";

import { LONGITUD_MAXIMA_COMENTARIO } from "../config/constantes";
import { esquemaComentario } from "../esquemas/comentario.esquema";
import { editarComentario } from "../servicios/comentarios.servicio";
import type { ComentarioPropio } from "../tipos/comentario";
import { ErrorApi } from "../utilidades/error-api";
import {
  erroresDeApi,
  erroresDeZod,
  mensajeDeError,
  type ErroresFormulario,
} from "../utilidades/errores-formulario";
import CampoAreaTexto from "./CampoAreaTexto";

type Props = {
  comentario: ComentarioPropio;
  alGuardar: () => void;
  alCancelar: () => void;
};

function EdicionComentario({ comentario, alGuardar, alCancelar }: Props) {
  const [texto, setTexto] = useState(comentario.contenido);
  const [errores, setErrores] = useState<ErroresFormulario>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [enviando, setEnviando] = useState(false);

  function alCambiar(evento: ChangeEvent<HTMLTextAreaElement>) {
    setTexto(evento.target.value);
  }

  async function alEnviar(evento: FormEvent) {
    evento.preventDefault();
    setErrorGeneral("");

    // 1. Se valida el texto en el navegador.
    const resultado = esquemaComentario.safeParse({ contenido: texto });
    if (!resultado.success) {
      setErrores(erroresDeZod(resultado.error));
      return;
    }
    setErrores({});

    // 2. Se guarda en la API y se avisa a la página para que recargue la lista.
    setEnviando(true);
    try {
      await editarComentario(comentario.id, resultado.data.contenido);
      alGuardar();
    } catch (error) {
      // 3. Un 422 va al campo; el resto (409 convocatoria cerrada, sin conexión...) arriba.
      if (error instanceof ErrorApi && error.estado === 422) {
        setErrores(erroresDeApi(error.detalles));
      } else {
        setErrorGeneral(mensajeDeError(error));
      }
    } finally {
      setEnviando(false);
    }
  }

  return (
    <form onSubmit={alEnviar} noValidate>
      {errorGeneral && (
        <div className="alert alert-danger" role="alert">
          {errorGeneral}
        </div>
      )}

      <CampoAreaTexto
        nombre="contenido"
        etiqueta="Texto del comentario"
        valor={texto}
        alCambiar={alCambiar}
        longitudMaxima={LONGITUD_MAXIMA_COMENTARIO}
        error={errores.contenido}
      />
      <p className="form-text">Al guardar, el comentario vuelve a quedar pendiente de revisión.</p>

      <div className="d-flex gap-2">
        <button type="submit" className="btn btn-primary" disabled={enviando}>
          {enviando ? "Guardando..." : "Guardar"}
        </button>
        <button type="button" className="btn btn-outline-secondary" onClick={alCancelar}>
          Cancelar
        </button>
      </div>
    </form>
  );
}

export default EdicionComentario;
