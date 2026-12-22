/**
 * constantes.ts
 * Valores fijos de la aplicación, con nombre, para no repetir textos sueltos por el código.
 */

import type { Rol } from "../tipos/usuario";

// Clave con la que se guarda el token en localStorage.
export const CLAVE_TOKEN = "token";

// Clave con la que se guarda el usuario en localStorage.
export const CLAVE_USUARIO = "usuario";

// Códigos con los que la API dice que el token ha caducado o no vale.
export const CODIGOS_SESION_INVALIDA = ["TOKEN_CADUCADO", "TOKEN_INVALIDO"];

// Evento que lanza el cliente cuando la sesión ya no vale.
export const EVENTO_SESION_CADUCADA = "sesion-caducada";

// Roles que pueden entrar al panel de gestión.
export const ROLES_PANEL: Rol[] = ["EDITOR", "ADMIN"];
