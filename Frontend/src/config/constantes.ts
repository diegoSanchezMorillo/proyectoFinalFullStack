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

// Publicaciones por página en el listado (6 encaja en la rejilla de 1, 2 y 3 columnas).
export const PUBLICACIONES_POR_PAGINA = 6;

// Elementos que se piden para los desplegables de filtros (el máximo que admite la API).
export const LIMITE_DESPLEGABLE = 100;

// Carpeta de la API donde están las imágenes subidas.
export const CARPETA_SUBIDAS = "uploads";
