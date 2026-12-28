/**
 * CampoTexto.tsx
 * Campo de formulario con su etiqueta y su mensaje de error, con las clases de Bootstrap.
 */

import type { ChangeEvent } from "react";

type Props = {
  nombre: string;
  etiqueta: string;
  valor: string;
  alCambiar: (evento: ChangeEvent<HTMLInputElement>) => void;
  error?: string;
  tipo?: "text" | "email" | "password" | "date";
  autoComplete?: string;
};

function CampoTexto({
  nombre,
  etiqueta,
  valor,
  alCambiar,
  error,
  tipo = "text",
  autoComplete,
}: Props) {
  return (
    <div className="mb-3">
      <label htmlFor={nombre} className="form-label">
        {etiqueta}
      </label>
      <input
        id={nombre}
        name={nombre}
        type={tipo}
        value={valor}
        onChange={alCambiar}
        autoComplete={autoComplete}
        className={error ? "form-control is-invalid" : "form-control"}
        aria-invalid={error ? true : undefined}
      />
      {error && <div className="invalid-feedback">{error}</div>}
    </div>
  );
}

export default CampoTexto;
