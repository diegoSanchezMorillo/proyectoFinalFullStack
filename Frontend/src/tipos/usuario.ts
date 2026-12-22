/**
 * usuario.ts
 * Tipos del usuario y de la respuesta del login.
 */

export type Rol = "USUARIO" | "EDITOR" | "ADMIN";

export type Usuario = {
  id: number;
  nombre: string;
  email: string;
  rol: Rol;
  creadoEn: string;
};

export type SesionIniciada = {
  token: string;
  usuario: Usuario;
};
