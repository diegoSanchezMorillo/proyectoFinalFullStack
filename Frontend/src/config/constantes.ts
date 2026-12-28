/**
 * constantes.ts
 * Valores fijos de la aplicación, con nombre, para no repetir textos sueltos por el código.
 */

import type { EstadoComentario } from "../tipos/comentario";
import type { EstadoConvocatoria, TipoConvocatoria } from "../tipos/convocatoria";
import type { EstadoPublicacion } from "../tipos/publicacion";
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

// Convocatorias por página en el listado.
export const CONVOCATORIAS_POR_PAGINA = 6;

// Texto que se muestra de cada tipo de convocatoria.
export const ETIQUETAS_TIPO: Record<TipoConvocatoria, string> = {
  AYUDA: "Ayuda",
  SUBVENCION: "Subvención",
  CURSO: "Curso",
};

// Las opciones del desplegable de tipo salen de las etiquetas.
export const OPCIONES_TIPO = Object.entries(ETIQUETAS_TIPO).map(([id, nombre]) => ({ id, nombre }));

// Texto que se muestra de cada estado de convocatoria.
export const ETIQUETAS_ESTADO: Record<EstadoConvocatoria, string> = {
  PROXIMA: "Próxima",
  ABIERTA: "Abierta",
  CERRADA: "Cerrada",
};

// Elementos que se muestran en cada bloque de la página de inicio.
export const ELEMENTOS_EN_INICIO = 3;

// Comentarios por página en las listas.
export const COMENTARIOS_POR_PAGINA = 10;

// Máximo de caracteres de un comentario (el mismo límite que pone la API).
export const LONGITUD_MAXIMA_COMENTARIO = 1000;

// Texto que se muestra de cada estado de comentario.
export const ETIQUETAS_ESTADO_COMENTARIO: Record<EstadoComentario, string> = {
  PENDIENTE: "Pendiente de revisión",
  APROBADO: "Aprobado",
  RECHAZADO: "Rechazado",
};

// Texto que se muestra de cada estado de publicación.
export const ETIQUETAS_ESTADO_PUBLICACION: Record<EstadoPublicacion, string> = {
  BORRADOR: "Borrador",
  PUBLICADA: "Publicada",
  PROGRAMADA: "Programada",
};

// Elementos por página en los listados del panel.
export const ELEMENTOS_POR_PAGINA_GESTION = 10;

// Tamaño máximo de una imagen subida, en MB y en bytes: el mismo límite que pone la API.
export const TAMANO_MAXIMO_IMAGEN_MB = 2;
export const TAMANO_MAXIMO_IMAGEN = TAMANO_MAXIMO_IMAGEN_MB * 1024 * 1024;

// Formatos de imagen que admite la API.
export const TIPOS_IMAGEN = ["image/jpeg", "image/png", "image/webp"];

// Nombre de la aplicación, que acompaña al título de cada página en la pestaña del navegador.
export const NOMBRE_APLICACION = "Conexión Rural";
