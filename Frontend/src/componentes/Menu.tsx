/**
 * Menu.tsx
 * Barra de navegación con los enlaces principales y los de sesión.
 * Se pliega en pantallas pequeñas.
 */

import { useState } from "react";
import { NavLink, useNavigate } from "react-router";

import { ROLES_PANEL } from "../config/constantes";
import { useSesion } from "../contextos/contexto-sesion";

function Menu() {
  const [abierto, setAbierto] = useState(false);
  const { usuario, cerrarSesion } = useSesion();
  const navegar = useNavigate();

  // La clase "show" de Bootstrap despliega el menú; React la añade o la quita.
  const clasesMenu = abierto ? "navbar-collapse collapse show" : "navbar-collapse collapse";

  const puedeVerPanel = usuario !== null && ROLES_PANEL.includes(usuario.rol);

  function cerrarMenu() {
    setAbierto(false);
  }

  // NavLink añade "active" al enlace de la página actual.
  function claseEnlace({ isActive }: { isActive: boolean }) {
    return isActive ? "nav-link active" : "nav-link";
  }

  // Cierra la sesión, pliega el menú y vuelve al inicio.
  function salir() {
    cerrarSesion();
    cerrarMenu();
    navegar("/");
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
              <NavLink className={claseEnlace} to="/" end onClick={cerrarMenu}>
                Inicio
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={claseEnlace} to="/publicaciones" onClick={cerrarMenu}>
                Publicaciones
              </NavLink>
            </li>
            <li className="nav-item">
              <NavLink className={claseEnlace} to="/convocatorias" onClick={cerrarMenu}>
                Convocatorias
              </NavLink>
            </li>
            {usuario && (
              <li className="nav-item">
                <NavLink className={claseEnlace} to="/mis-comentarios" onClick={cerrarMenu}>
                  Mis comentarios
                </NavLink>
              </li>
            )}
            {puedeVerPanel && (
              <li className="nav-item">
                <NavLink className={claseEnlace} to="/panel" onClick={cerrarMenu}>
                  Panel
                </NavLink>
              </li>
            )}
          </ul>

          <ul className="navbar-nav align-items-md-center">
            {usuario ? (
              <>
                <li className="nav-item">
                  <span className="navbar-text me-md-3">{usuario.nombre}</span>
                </li>
                <li className="nav-item">
                  <button type="button" className="btn btn-outline-primary btn-sm" onClick={salir}>
                    Salir
                  </button>
                </li>
              </>
            ) : (
              <>
                <li className="nav-item">
                  <NavLink className={claseEnlace} to="/login" onClick={cerrarMenu}>
                    Entrar
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className="btn btn-primary btn-sm" to="/registro" onClick={cerrarMenu}>
                    Registrarse
                  </NavLink>
                </li>
              </>
            )}
          </ul>
        </div>
      </div>
    </nav>
  );
}

export default Menu;
