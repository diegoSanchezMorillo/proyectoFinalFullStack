/**
 * contexto-sesion.ts
 * Contexto de la sesión: quién ha iniciado sesión y las acciones para entrar y salir.
 * Lo rellena ProveedorSesion y se lee con useSesion.
 */

import { createContext, useContext } from "react";

import type { Usuario } from "../tipos/usuario";

type ValorSesion = {
  usuario: Usuario | null;
  iniciarSesion: (email: string, contrasena: string) => Promise<void>;
  cerrarSesion: () => void;
};

export const ContextoSesion = createContext<ValorSesion | null>(null);

// Devuelve la sesión actual. Solo se puede usar dentro de ProveedorSesion.
export function useSesion() {
  const valor = useContext(ContextoSesion);
  if (!valor) {
    throw new Error("useSesion se tiene que usar dentro de ProveedorSesion");
  }
  return valor;
}
