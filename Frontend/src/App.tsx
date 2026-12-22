/**
 * App.tsx
 * Componente raíz de la aplicación.
 */

import { BrowserRouter } from "react-router";

import ProveedorSesion from "./contextos/ProveedorSesion";
import Rutas from "./rutas/rutas";

function App() {
  return (
    <BrowserRouter>
      <ProveedorSesion>
        <Rutas />
      </ProveedorSesion>
    </BrowserRouter>
  );
}

export default App;
