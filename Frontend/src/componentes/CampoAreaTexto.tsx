/**
 * CampoAreaTexto.tsx
 * Campo de varias líneas con su etiqueta, su contador de caracteres y su mensaje de error.
 */

import type { ChangeEvent } from "react";

type Props = {
  nombre: string;
  etiqueta: string;
  valor: string;
  alCambiar: (evento: ChangeEvent<HTMLTextAreaElement>) => void;
  longitudMaxima: number;
  error?: string;
  filas?: number;
};

function CampoAreaTexto({
  nombre,
  etiqueta,
  valor,
  alCambiar,
  longitudMaxima,
  error,
  filas = 4,
}: Props) {
  return (
    <div className="mb-3">
      <label htmlFor={nombre} className="form-label">
        {etiqueta}
      </label>
      <textarea
        id={nombre}
        name={nombre}
        rows={filas}
        value={valor}
        onChange={alCambiar}
        maxLength={longitudMaxima}
        className={error ? "form-control is-invalid" : "form-control"}
        aria-invalid={error ? true : undefined}
      />
      {error && <div className="invalid-feedback">{error}</div>}
      <div className="form-text text-end">
        {valor.length} / {longitudMaxima}
      </div>
    </div>
  );
}

export default CampoAreaTexto;
