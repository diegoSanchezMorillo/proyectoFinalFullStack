/**
 * main.tsx
 * Punto de entrada: monta el componente App dentro del <div id="root"> de index.html.
 * StrictMode solo actúa en desarrollo: avisa de errores comunes ejecutando dos veces
 * algunos componentes y efectos.
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
