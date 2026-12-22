/**
 * main.tsx
 * Punto de entrada: monta el componente App dentro del <div id="root"> de index.html.
 * StrictMode ayuda a detectar errores en desarrollo.
 */

import { StrictMode } from "react";
import { createRoot } from "react-dom/client";

// Solo el CSS de Bootstrap. Su JavaScript no se carga: el menú y las ventanas los controla React.
import "bootstrap/dist/css/bootstrap.min.css";
import "@fontsource/inter/400.css";
import "@fontsource/inter/600.css";
import "@fontsource/lora/600.css";
import "./estilos/tema.css";

import App from "./App.tsx";

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App />
  </StrictMode>,
);
