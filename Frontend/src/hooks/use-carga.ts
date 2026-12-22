/**
 * use-carga.ts
 * Hook que hace una petición al montar el componente y cada vez que cambia la función, y
 * devuelve el estado: los datos, si está cargando y el mensaje de error.
 */

import { useEffect, useState } from "react";

import { mensajeDeError } from "../utilidades/errores-formulario";

/**
 * @param pedir Función que hace la petición. Tiene que estar envuelta en useCallback: si es una
 * función nueva en cada render, el efecto se repetiría sin parar.
 * @returns Los datos (null hasta que llegan), si está cargando y el error (null si no hay).
 */
export function useCarga<T>(pedir: () => Promise<T>) {
  const [datos, setDatos] = useState<T | null>(null);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    // Si `pedir` cambia antes de que llegue la respuesta, la antigua se descarta.
    let vigente = true;

    async function cargar() {
      // 1. Empieza una carga nueva.
      setCargando(true);
      setError(null);

      // 2. Se pide y se guarda el resultado, o el mensaje del error.
      try {
        const resultado = await pedir();
        if (vigente) {
          setDatos(resultado);
        }
      } catch (fallo) {
        if (vigente) {
          setError(mensajeDeError(fallo));
        }
      } finally {
        if (vigente) {
          setCargando(false);
        }
      }
    }

    cargar();

    // 3. Al limpiar el efecto, lo que llegue de esta petición ya no se aplica.
    return () => {
      vigente = false;
    };
  }, [pedir]);

  return { datos, cargando, error };
}
