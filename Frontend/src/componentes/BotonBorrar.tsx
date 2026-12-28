/**
 * BotonBorrar.tsx
 * Botón "Borrar" que pide confirmación con dos botones ("Sí, borrar" y "No"), sin ventanas del
 * navegador. Al confirmar llama a alConfirmar; si falla, muestra el mensaje del error.
 */

import { useState } from "react";

import { mensajeDeError } from "../utilidades/errores-formulario";

type Props = {
  alConfirmar: () => Promise<void>;
  pregunta?: string;
};

function BotonBorrar({ alConfirmar, pregunta = "¿Seguro?" }: Props) {
  const [confirmando, setConfirmando] = useState(false);
  const [borrando, setBorrando] = useState(false);
  const [error, setError] = useState("");

  async function confirmar() {
    setError("");
    setBorrando(true);
    try {
      await alConfirmar();
    } catch (fallo) {
      setError(mensajeDeError(fallo));
      setBorrando(false);
    }
  }

  return (
    <div>
      {error && (
        <div className="alert alert-danger py-1 px-2 small" role="alert">
          {error}
        </div>
      )}

      {confirmando ? (
        <div className="d-flex flex-wrap align-items-center gap-2">
          <span>{pregunta}</span>
          <button
            type="button"
            className="btn btn-sm btn-danger"
            disabled={borrando}
            onClick={confirmar}
          >
            {borrando ? "Borrando..." : "Sí, borrar"}
          </button>
          <button
            type="button"
            className="btn btn-sm btn-outline-secondary"
            disabled={borrando}
            onClick={() => setConfirmando(false)}
          >
            No
          </button>
        </div>
      ) : (
        <button
          type="button"
          className="btn btn-sm btn-outline-danger"
          onClick={() => setConfirmando(true)}
        >
          Borrar
        </button>
      )}
    </div>
  );
}

export default BotonBorrar;
