/**
 * Layout.tsx
 * Estructura común de todas las páginas: menú arriba, contenido en medio y pie abajo.
 */

import { useEffect } from "react";
import { Outlet, useLocation } from "react-router";

import Menu from "./Menu";
import PiePagina from "./PiePagina";

function Layout() {
  const { pathname } = useLocation();

  // Una SPA no recarga la página: al cambiar de ruta se vuelve arriba a mano.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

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
