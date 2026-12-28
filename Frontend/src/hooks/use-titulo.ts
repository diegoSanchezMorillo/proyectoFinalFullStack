/**
 * use-titulo.ts
 * Hook que pone el título de la pestaña del navegador: "Publicaciones | Conexión Rural". Sin
 * título, queda solo el nombre de la aplicación.
 */

import { useEffect } from "react";

import { NOMBRE_APLICACION } from "../config/constantes";

export function useTitulo(titulo: string) {
  // El título está fuera de React (es del navegador), por eso se cambia en un efecto.
  useEffect(() => {
    document.title = titulo ? `${titulo} | ${NOMBRE_APLICACION}` : NOMBRE_APLICACION;
  }, [titulo]);
}
