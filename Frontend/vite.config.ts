import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
  plugins: [react()],
  server: {
    // Es el puerto que la API permite por CORS (ORIGEN_FRONTEND_POR_DEFECTO en el backend).
    port: 3001,
    // Si el 3001 está ocupado, falla en vez de saltar al 3002: la API rechazaría las peticiones.
    strictPort: true,
  },
});
