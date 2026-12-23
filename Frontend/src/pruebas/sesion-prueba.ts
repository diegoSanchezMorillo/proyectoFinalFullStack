/**
 * sesion-prueba.ts
 * Deja en localStorage una sesión de prueba, como la que guarda el login.
 */

import { CLAVE_TOKEN, CLAVE_USUARIO } from "../config/constantes";
import type { Rol, Usuario } from "../tipos/usuario";

export function guardarSesionDePrueba(rol: Rol = "USUARIO") {
  const usuario: Usuario = {
    id: 1,
    nombre: "Usuario Prueba",
    email: "prueba@conexionrural.es",
    rol,
    creadoEn: "2026-01-01T00:00:00.000Z",
  };
  localStorage.setItem(CLAVE_TOKEN, "token-de-prueba");
  localStorage.setItem(CLAVE_USUARIO, JSON.stringify(usuario));
}
