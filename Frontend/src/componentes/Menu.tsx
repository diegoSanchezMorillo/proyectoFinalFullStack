/**
 * Menu.tsx
 * Barra de navegación con los enlaces principales. Se pliega en pantallas pequeñas.
 */

import { useState } from "react";
import { NavLink } from "react-router";

function Menu() {
  const [abierto, setAbierto] = useState(false);

  // La clase "show" de Bootstrap despliega el menú; React la añade o la quita.
  const clasesMenu = abierto ? "navbar-collapse collapse show" : "navbar-collapse collapse";

  // NavLink añade "active" al enlace de la página actual.
  function claseEnlace({ isActive }: { isActive: boolean }) {
    return isActive ? "nav-link active" : "nav-link";
  }

  return (
    <nav className="navbar navbar-expand-md bg-body-tertiary border-bottom">
      <div className="container">
        <NavLink className="navbar-brand" to="/">
          Conexión Rural
        </NavLink>

        <button
          type="button"
          className="navbar-toggler"
          aria-label="Abrir o cerrar el menú"
          aria-expanded={abierto}
          onClick={() => setAbierto(!abierto)}
        >
          <span className="navbar-toggler-icon"></span>
        </button>

        <div className={clasesMenu}>
          <ul className="navbar-nav me-auto">
            <li className="nav-item">
              <NavLink className={claseEnlace} to="/" end onClick={() => setAbierto(false)}>
                Inicio
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                className={claseEnlace}
                to="/publicaciones"
                onClick={() => setAbierto(false)}
              >
                Publicaciones
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink
                className={claseEnlace}
                to="/convocatorias"
                onClick={() => setAbierto(false)}
              >
                Convocatorias
              </NavLink>
            </li>
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Menu;
