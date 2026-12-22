/**
 * entorno.ts
 * Único fichero que lee las variables de entorno (.env). El resto del código importa de aquí.
 */

const urlApi = import.meta.env.VITE_URL_API;

if (typeof urlApi !== "string" || urlApi === "") {
  throw new Error("Falta VITE_URL_API en el .env (mira .env.example)");
}

export const entorno = {
  urlApi,
};
