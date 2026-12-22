import react from "@vitejs/plugin-react";
import { defineConfig } from "vitest/config";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Es el puerto que la API permite por CORS (ORIGEN_FRONTEND_POR_DEFECTO en el backend).
    port: 3001,
    // Si el 3001 está ocupado, falla en vez de saltar al 3002: la API rechazaría las peticiones.
    strictPort: true,
  },
  test: {
    // jsdom simula un navegador (localStorage, DOM) dentro de Node.
    environment: "jsdom",
    setupFiles: "./src/pruebas/preparar.ts",
    // URL fija para los tests: no dependen del .env de cada máquina.
    env: { VITE_URL_API: "http://api.prueba/api/v1" },
  },
});
