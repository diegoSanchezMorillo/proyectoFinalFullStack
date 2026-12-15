/**
 * Layout.tsx
 * Estructura común de todas las páginas: menú arriba, contenido en medio y pie abajo.
 */

import { Outlet } from "react-router";

import Menu from "./Menu";
import PiePagina from "./PiePagina";

function Layout() {
  return (
    <div className="d-flex flex-column min-vh-100">
      <Menu />
      <main className="container flex-grow-1 py-4">
        <Outlet />
      </main>
      <PiePagina />
    </div>
  );
}

export default Layout;
