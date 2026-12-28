/**
 * Panel.tsx
 * Marco del panel de gestión para editores y administradores: título, pestañas y, debajo,
 * la página de cada sección (Outlet).
 */

import { NavLink, Outlet } from "react-router";
import { useTitulo } from "../../hooks/use-titulo";

// Secciones del panel: una pestaña y sus rutas hijas por cada una.
const SECCIONES = [
  { ruta: "publicaciones", nombre: "Publicaciones" },
  { ruta: "convocatorias", nombre: "Convocatorias" },
  { ruta: "comentarios", nombre: "Comentarios" },
  { ruta: "categorias", nombre: "Categorías" },
  { ruta: "localidades", nombre: "Localidades" },
];

function Panel() {
  useTitulo("Panel de gestión");
  return (
    <>
      <h1 className="mb-3">Panel de gestión</h1>

      {/* En pantallas estrechas las pestañas no bajan de línea: la fila se desplaza de lado. */}
      <div className="overflow-x-auto mb-4">
        <ul className="nav nav-tabs flex-nowrap text-nowrap">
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
      </div>

      <Outlet />
    </>
  );
}

export default Panel;
