/**
 * rutas.tsx
 * Define las rutas de la aplicación. Todas cuelgan del Layout.
 */

import { Route, Routes } from "react-router";

import Layout from "../componentes/Layout";
import Convocatorias from "../paginas/publicas/Convocatorias";
import Inicio from "../paginas/publicas/Inicio";
import NoEncontrada from "../paginas/publicas/NoEncontrada";
import Publicaciones from "../paginas/publicas/Publicaciones";

function Rutas() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="publicaciones" element={<Publicaciones />} />
        <Route path="convocatorias" element={<Convocatorias />} />
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}

export default Rutas;
