/**
 * FormularioComentario.tsx
 * Formulario para escribir un comentario en una publicación o una convocatoria.
 * Sin sesión, enseña un enlace para entrar. El comentario queda pendiente de revisión, así
 * que no se añade a la lista: se avisa con un mensaje.
 */

import { useState, type ChangeEvent, type FormEvent } from "react";
import { Link } from "react-router";

import { LONGITUD_MAXIMA_COMENTARIO } from "../config/constantes";
import { useSesion } from "../contextos/contexto-sesion";
import { esquemaComentario } from "../esquemas/comentario.esquema";
import { crearComentario } from "../servicios/comentarios.servicio";
import type { TipoContenido } from "../tipos/comentario";
import { ErrorApi } from "../utilidades/error-api";
import {
  erroresDeApi,
  erroresDeZod,
  mensajeDeError,
  type ErroresFormulario,
} from "../utilidades/errores-formulario";
import CampoAreaTexto from "./CampoAreaTexto";

type Props = {
  tipo: TipoContenido;
  id: number;
};

function FormularioComentario({ tipo, id }: Props) {
  const { usuario } = useSesion();

  const [texto, setTexto] = useState("");
  const [errores, setErrores] = useState<ErroresFormulario>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [enviado, setEnviado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  if (!usuario) {
    return (
      <p>
        <Link to="/login">Inicia sesión</Link> para escribir un comentario.
      </p>
    );
  }

  function alCambiar(evento: ChangeEvent<HTMLTextAreaElement>) {
    setTexto(evento.target.value);
  }

  async function alEnviar(evento: FormEvent) {
    evento.preventDefault();
    setErrorGeneral("");
    setEnviado(false);

    // 1. Se valida el texto en el navegador.
    const resultado = esquemaComentario.safeParse({ contenido: texto });
    if (!resultado.success) {
      setErrores(erroresDeZod(resultado.error));
      return;
    }
    setErrores({});

    // 2. Se envía a la API. Si va bien, se vacía el campo y se avisa de la revisión.
    setEnviando(true);
    try {
      await crearComentario({ tipo, id }, resultado.data.contenido);
      setTexto("");
      setEnviado(true);
    } catch (error) {
      // 3. Un 422 se enseña en el campo; el resto (409 cerrada, 429 límite por hora, sin
      // conexión...) encima del formulario, con el mensaje de la API.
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
      {enviado && (
        <div className="alert alert-success" role="status">
          Comentario enviado. Se publicará cuando un moderador lo revise.
        </div>
      )}
      {errorGeneral && (
        <div className="alert alert-danger" role="alert">
          {errorGeneral}
        </div>
      )}

      <CampoAreaTexto
        nombre="contenido"
        etiqueta="Tu comentario"
        valor={texto}
        alCambiar={alCambiar}
        longitudMaxima={LONGITUD_MAXIMA_COMENTARIO}
        error={errores.contenido}
      />

      <button type="submit" className="btn btn-primary" disabled={enviando}>
        {enviando ? "Enviando..." : "Enviar comentario"}
      </button>
    </form>
  );
}

export default FormularioComentario;
