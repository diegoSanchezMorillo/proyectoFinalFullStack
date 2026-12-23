/**
 * cliente-api.ts
 * Único sitio que hace peticiones a la API. Añade la URL base y el token, y convierte los
 * fallos en ErrorApi.
 */

import { CODIGOS_SESION_INVALIDA, EVENTO_SESION_CADUCADA } from "../config/constantes";
import { entorno } from "../config/entorno";
import type { CuerpoError } from "../tipos/api";
import { leerToken } from "../utilidades/almacen-sesion";
import { ErrorApi } from "../utilidades/error-api";

type Parametros = Record<string, string | number | undefined>;

type Opciones = {
  metodo?: "GET" | "POST" | "PUT" | "PATCH" | "DELETE";
  cuerpo?: unknown;
  parametros?: Parametros;
};

// Añade a la ruta los parámetros de consulta (?pagina=2). Los vacíos no se envían.
function conParametros(ruta: string, parametros: Parametros = {}) {
  const consulta = new URLSearchParams();

  for (const [nombre, valor] of Object.entries(parametros)) {
    if (valor !== undefined && valor !== "") {
      consulta.set(nombre, String(valor));
    }
  }

  const texto = consulta.toString();
  return texto ? `${ruta}?${texto}` : ruta;
}

// Un FormData (un fichero) se envía tal cual. Todo lo demás, como JSON.
function cuerpoDePeticion(cuerpo: unknown) {
  if (cuerpo === undefined || cuerpo instanceof FormData) {
    return cuerpo;
  }
  return JSON.stringify(cuerpo);
}

/**
 * Hace una petición a la API y devuelve el JSON de la respuesta.
 * @param ruta Ruta sin el prefijo de la API, por ejemplo "/auth/login".
 * @param opciones Método (GET por defecto), cuerpo (JSON o un FormData con un fichero) y parámetros de consulta.
 * @returns La respuesta tal cual, por ejemplo { datos, mensaje }.
 * @throws ErrorApi si la API responde con un error o no se puede conectar.
 */
export async function peticion<T>(ruta: string, opciones: Opciones = {}): Promise<T> {
  // 1. Cabeceras: JSON (salvo con un fichero) y, si hay sesión, el token. Con un FormData no
  // se pone Content-Type: lo pone el navegador, con el separador que necesita.
  const cabeceras: Record<string, string> = {};
  if (!(opciones.cuerpo instanceof FormData)) {
    cabeceras["Content-Type"] = "application/json";
  }
  const token = leerToken();
  if (token) {
    cabeceras.Authorization = `Bearer ${token}`;
  }

  // 2. Petición. Si no hay red o la API está apagada, fetch lanza un error.
  let respuesta: Response;
  try {
    respuesta = await fetch(`${entorno.urlApi}${conParametros(ruta, opciones.parametros)}`, {
      method: opciones.metodo ?? "GET",
      headers: cabeceras,
      body: cuerpoDePeticion(opciones.cuerpo),
    });
  } catch {
    throw new ErrorApi(0, "SIN_CONEXION", "No se puede conectar con el servidor");
  }

  // 3. Borrar responde 204 sin cuerpo: no hay JSON que leer.
  if (respuesta.status === 204) {
    return undefined as T;
  }

  // 4. Leer el JSON. Si el servidor devuelve otra cosa (una página de error, por ejemplo), falla.
  let cuerpo: unknown;
  try {
    cuerpo = await respuesta.json();
  } catch {
    throw new ErrorApi(
      respuesta.status,
      "RESPUESTA_NO_VALIDA",
      "Respuesta inesperada del servidor",
    );
  }

  // 5. Los errores de la API traen { error: { codigo, mensaje, detalles? } }.
  if (!respuesta.ok) {
    const { error } = cuerpo as CuerpoError;
    // El token ha caducado o no vale: se avisa para que se cierre la sesión.
    if (CODIGOS_SESION_INVALIDA.includes(error.codigo)) {
      window.dispatchEvent(new Event(EVENTO_SESION_CADUCADA));
    }
    throw new ErrorApi(respuesta.status, error.codigo, error.mensaje, error.detalles);
  }

  return cuerpo as T;
}
