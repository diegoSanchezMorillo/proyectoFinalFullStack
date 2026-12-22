/**
 * auth.servicio.ts
 * Llamadas a la API de autenticación: login y registro.
 */

import type { Respuesta } from "../tipos/api";
import type { SesionIniciada, Usuario } from "../tipos/usuario";
import { peticion } from "./cliente-api";

/**
 * Inicia sesión con email y contraseña.
 * @returns El token y los datos del usuario.
 * @throws ErrorApi 401 si las credenciales no son correctas.
 */
export async function iniciarSesion(datos: { email: string; contrasena: string }) {
  const respuesta = await peticion<Respuesta<SesionIniciada>>("/auth/login", {
    metodo: "POST",
    cuerpo: datos,
  });

  return respuesta.datos;
}

/**
 * Crea una cuenta nueva. La API siempre le da el rol USUARIO.
 * @returns El usuario creado (sin token: después hay que iniciar sesión).
 * @throws ErrorApi 409 si el email ya está registrado, 422 si los datos no son válidos.
 */
export async function registrar(datos: { nombre: string; email: string; contrasena: string }) {
  const respuesta = await peticion<Respuesta<Usuario>>("/auth/registro", {
    metodo: "POST",
    cuerpo: datos,
  });

  return respuesta.datos;
}
