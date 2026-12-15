/**
 * App.tsx
 * Componente raíz de la aplicación.
 */

import { BrowserRouter } from "react-router";

import Rutas from "./rutas/rutas";

function App() {
  return (
    <BrowserRouter>
      <Rutas />
    </BrowserRouter>
  );
}

export default App;
