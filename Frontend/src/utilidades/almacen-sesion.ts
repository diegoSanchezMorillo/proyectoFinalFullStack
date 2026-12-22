/**
 * almacen-sesion.ts
 * Guarda, lee y borra la sesión (token y usuario) en localStorage.
 */

import { CLAVE_TOKEN, CLAVE_USUARIO } from "../config/constantes";
import type { SesionIniciada, Usuario } from "../tipos/usuario";

export function guardarSesion(sesion: SesionIniciada) {
  localStorage.setItem(CLAVE_TOKEN, sesion.token);
  localStorage.setItem(CLAVE_USUARIO, JSON.stringify(sesion.usuario));
}

export function leerToken() {
  return localStorage.getItem(CLAVE_TOKEN);
}

// Devuelve la sesión guardada, o null si no hay ninguna o está dañada.
export function leerSesion(): SesionIniciada | null {
  const token = localStorage.getItem(CLAVE_TOKEN);
  const textoUsuario = localStorage.getItem(CLAVE_USUARIO);
  if (!token || !textoUsuario) {
    return null;
  }

  try {
    const usuario = JSON.parse(textoUsuario) as Usuario;
    return { token, usuario };
  } catch {
    borrarSesion();
    return null;
  }
}

export function borrarSesion() {
  localStorage.removeItem(CLAVE_TOKEN);
  localStorage.removeItem(CLAVE_USUARIO);
}
