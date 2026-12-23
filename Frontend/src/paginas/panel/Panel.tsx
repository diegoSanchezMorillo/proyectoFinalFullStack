/**
 * Panel.tsx
 * Marco del panel de gestión para editores y administradores: título, pestañas y, debajo,
 * la página de cada sección (Outlet).
 */

import { NavLink, Outlet } from "react-router";

function Panel() {
  return (
    <>
      <h1 className="mb-3">Panel de gestión</h1>

      <ul className="nav nav-tabs mb-4">
        <li className="nav-item">
          {/* NavLink añade "active" a la pestaña de la sección en la que se está. */}
          <NavLink
            to="publicaciones"
            className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
          >
            Publicaciones
          </NavLink>
        </li>
      </ul>

      <Outlet />
    </>
  );
}

export default Panel;
