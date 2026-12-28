/**
 * Panel.tsx
 * Marco del panel de gestión para editores y administradores: título, pestañas y, debajo,
 * la página de cada sección (Outlet).
 */

import { NavLink, Outlet } from "react-router";

// Secciones del panel: una pestaña y sus rutas hijas por cada una.
const SECCIONES = [
  { ruta: "publicaciones", nombre: "Publicaciones" },
  { ruta: "convocatorias", nombre: "Convocatorias" },
  { ruta: "comentarios", nombre: "Comentarios" },
  { ruta: "categorias", nombre: "Categorías" },
  { ruta: "localidades", nombre: "Localidades" },
];

function Panel() {
  return (
    <>
      <h1 className="mb-3">Panel de gestión</h1>

      <ul className="nav nav-tabs mb-4">
        {SECCIONES.map((seccion) => (
          <li className="nav-item" key={seccion.ruta}>
            {/* NavLink añade "active" a la pestaña de la sección en la que se está. */}
            <NavLink
              to={seccion.ruta}
              className={({ isActive }) => (isActive ? "nav-link active" : "nav-link")}
            >
              {seccion.nombre}
            </NavLink>
          </li>
        ))}
      </ul>

      <Outlet />
    </>
  );
}

export default Panel;
