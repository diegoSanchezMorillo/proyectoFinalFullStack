/**
 * NoEncontrada.tsx
 * Página que se muestra cuando la dirección no coincide con ninguna ruta (404).
 */

import { Link } from "react-router";
import { useTitulo } from "../../hooks/use-titulo";

function NoEncontrada() {
  useTitulo("Página no encontrada");
  return (
    <>
      <h1>Página no encontrada</h1>
      <p>La dirección que buscas no existe.</p>
      {/* Link navega sin recargar la página. */}
      <Link to="/">Volver al inicio</Link>
    </>
  );
}

export default NoEncontrada;
