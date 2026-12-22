// Envuelve las rutas privadas: sin sesión redirige al login y, si se piden roles,
// avisa cuando el usuario no tiene ninguno de ellos.

import type { ReactNode } from "react";
import { Navigate } from "react-router";
import { useSesion } from "../contextos/contexto-sesion";
import type { Rol } from "../tipos/usuario";

type Props = {
  roles?: Rol[];
  children: ReactNode;
};

/**
 * Muestra su contenido solo si hay sesión y, cuando se indican roles, si el usuario tiene uno.
 * Recibe los roles permitidos (opcional) y el contenido a proteger.
 */
function RutaProtegida({ roles, children }: Props) {
  const { usuario } = useSesion();

  // 1. Sin sesión: al login
  if (!usuario) {
    return <Navigate to="/login" replace />;
  }

  // 2. Con sesión pero sin el rol necesario: aviso
  if (roles && !roles.includes(usuario.rol)) {
    return (
      <div className="alert alert-warning" role="alert">
        No tienes permiso para ver esta página.
      </div>
    );
  }

  // 3. Todo correcto: se muestra el contenido
  return <>{children}</>;
}

export default RutaProtegida;
