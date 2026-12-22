/**
 * EstadoCarga.tsx
 * Muestra el estado de una carga de datos: cargando, error o lista vacía. Si todo va bien,
 * muestra el contenido que lleva dentro.
 */

import type { ReactNode } from "react";

type Props = {
  cargando: boolean;
  error: string | null;
  vacio?: boolean;
  mensajeVacio?: string;
  children: ReactNode;
};

function EstadoCarga({ cargando, error, vacio = false, mensajeVacio = "", children }: Props) {
  if (cargando) {
    return (
      <div className="text-center py-5" role="status">
        <div className="spinner-border text-primary" aria-hidden="true"></div>
        <p className="mt-2 mb-0">Cargando...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="alert alert-danger" role="alert">
        {error}
      </div>
    );
  }

  if (vacio) {
    return <p className="text-center text-body-secondary py-5">{mensajeVacio}</p>;
  }

  return <>{children}</>;
}

export default EstadoCarga;
