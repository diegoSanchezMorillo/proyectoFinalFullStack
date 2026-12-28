/**
 * rutas.tsx
 * Define las rutas de la aplicación. Todas cuelgan del Layout.
 */

import { Navigate, Route, Routes } from "react-router";

import Layout from "../componentes/Layout";
import RutaProtegida from "../componentes/RutaProtegida";
import { ROLES_PANEL } from "../config/constantes";
import ComentariosGestion from "../paginas/panel/ComentariosGestion";
import ConvocatoriaEditar from "../paginas/panel/ConvocatoriaEditar";
import ConvocatoriaNueva from "../paginas/panel/ConvocatoriaNueva";
import ConvocatoriasGestion from "../paginas/panel/ConvocatoriasGestion";
import GestionCatalogo from "../paginas/panel/GestionCatalogo";
import Panel from "../paginas/panel/Panel";
import PublicacionEditar from "../paginas/panel/PublicacionEditar";
import PublicacionesGestion from "../paginas/panel/PublicacionesGestion";
import PublicacionNueva from "../paginas/panel/PublicacionNueva";
import MisComentarios from "../paginas/usuario/MisComentarios";
import ConvocatoriaDetalle from "../paginas/publicas/ConvocatoriaDetalle";
import Convocatorias from "../paginas/publicas/Convocatorias";
import Inicio from "../paginas/publicas/Inicio";
import Login from "../paginas/publicas/Login";
import NoEncontrada from "../paginas/publicas/NoEncontrada";
import PublicacionDetalle from "../paginas/publicas/PublicacionDetalle";
import Publicaciones from "../paginas/publicas/Publicaciones";
import Registro from "../paginas/publicas/Registro";

function Rutas() {
  return (
    <Routes>
      <Route element={<Layout />}>
        <Route index element={<Inicio />} />
        <Route path="publicaciones" element={<Publicaciones />} />
        <Route path="publicaciones/:id" element={<PublicacionDetalle />} />
        <Route path="convocatorias" element={<Convocatorias />} />
        <Route path="convocatorias/:id" element={<ConvocatoriaDetalle />} />
        <Route path="login" element={<Login />} />
        <Route path="registro" element={<Registro />} />
        <Route
          path="mis-comentarios"
          element={
            <RutaProtegida>
              <MisComentarios />
            </RutaProtegida>
          }
        />
        <Route
          path="panel"
          element={
            <RutaProtegida roles={ROLES_PANEL}>
              <Panel />
            </RutaProtegida>
          }
        >
          <Route index element={<Navigate to="publicaciones" replace />} />
          <Route path="publicaciones" element={<PublicacionesGestion />} />
          <Route path="publicaciones/nueva" element={<PublicacionNueva />} />
          <Route path="publicaciones/:id" element={<PublicacionEditar />} />
          <Route path="convocatorias" element={<ConvocatoriasGestion />} />
          <Route path="convocatorias/nueva" element={<ConvocatoriaNueva />} />
          <Route path="convocatorias/:id" element={<ConvocatoriaEditar />} />
          <Route path="comentarios" element={<ComentariosGestion />} />
          {/* La key da a cada pestaña su propio estado: sin ella, el aviso pasaría de una a otra. */}
          <Route
            path="categorias"
            element={
              <GestionCatalogo
                key="categorias"
                ruta="/categorias"
                titulo="Categorías"
                singular="categoría"
              />
            }
          />
          <Route
            path="localidades"
            element={
              <GestionCatalogo
                key="localidades"
                ruta="/localidades"
                titulo="Localidades"
                singular="localidad"
              />
            }
          />
        </Route>
        <Route path="*" element={<NoEncontrada />} />
      </Route>
    </Routes>
  );
}

export default Rutas;
