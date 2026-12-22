/**
 * ProveedorSesion.tsx
 * Guarda la sesión en estado y en localStorage, y la reparte a toda la aplicación.
 * También cierra la sesión cuando el cliente avisa de que el token ha caducado.
 */

import { useEffect, useState, type ReactNode } from "react";

import { EVENTO_SESION_CADUCADA } from "../config/constantes";
import { iniciarSesion as pedirInicioSesion } from "../servicios/auth.servicio";
import { borrarSesion, guardarSesion, leerSesion } from "../utilidades/almacen-sesion";
import { ContextoSesion } from "./contexto-sesion";

function ProveedorSesion({ children }: { children: ReactNode }) {
  // Al abrir la página se recupera la sesión guardada (si hay una).
  const [usuario, setUsuario] = useState(() => leerSesion()?.usuario ?? null);

  // Cuando el cliente avisa de que el token ya no vale, se cierra la sesión.
  useEffect(() => {
    function alCaducar() {
      borrarSesion();
      setUsuario(null);
    }

    window.addEventListener(EVENTO_SESION_CADUCADA, alCaducar);
    return () => window.removeEventListener(EVENTO_SESION_CADUCADA, alCaducar);
  }, []);

  async function iniciarSesion(email: string, contrasena: string) {
    // 1. La API valida las credenciales; si no son correctas lanza ErrorApi.
    const sesion = await pedirInicioSesion({ email, contrasena });

    // 2. Se guarda para que sobreviva a recargar la página y se actualiza el estado.
    guardarSesion(sesion);
    setUsuario(sesion.usuario);
  }

  function cerrarSesion() {
    borrarSesion();
    setUsuario(null);
  }

  return (
    <ContextoSesion.Provider value={{ usuario, iniciarSesion, cerrarSesion }}>
      {children}
    </ContextoSesion.Provider>
  );
}

export default ProveedorSesion;
