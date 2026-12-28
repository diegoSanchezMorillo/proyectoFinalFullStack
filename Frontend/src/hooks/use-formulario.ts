/**
 * use-formulario.ts
 * Hook con la mecánica común de los formularios del panel: los valores, los errores y el envío.
 * Cada formulario pone sus campos; aquí se valida con zod y se guarda.
 */

import { useState, type ChangeEvent, type FormEvent } from "react";
import type { ZodType } from "zod";

import { ErrorApi } from "../utilidades/error-api";
import {
  erroresDeApi,
  erroresDeZod,
  mensajeDeError,
  type ErroresFormulario,
} from "../utilidades/errores-formulario";

/**
 * @param esquema Reglas de validación (zod).
 * @param valoresIniciales Valores con los que empieza el formulario.
 * @param guardar Qué hacer con los datos ya validados (crear o editar).
 * @returns Los valores, los errores, el estado del envío y las funciones para los campos.
 */
export function useFormulario<Valores extends object, Datos>(
  esquema: ZodType<Datos>,
  valoresIniciales: Valores,
  guardar: (datos: Datos) => Promise<void>,
) {
  const [valores, setValores] = useState(valoresIniciales);
  const [errores, setErrores] = useState<ErroresFormulario>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [guardado, setGuardado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  // Para los campos de texto: el nombre del input es el nombre del valor.
  function alCambiar(evento: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setValores({ ...valores, [evento.target.name]: evento.target.value });
  }

  // Para los desplegables y las casillas, que no son un input con nombre.
  function cambiarValor<Nombre extends keyof Valores>(nombre: Nombre, valor: Valores[Nombre]) {
    setValores({ ...valores, [nombre]: valor });
  }

  async function alEnviar(evento: FormEvent) {
    evento.preventDefault();
    setErrorGeneral("");
    setGuardado(false);

    // 1. Se valida en el navegador antes de molestar a la API.
    const resultado = esquema.safeParse(valores);
    if (!resultado.success) {
      setErrores(erroresDeZod(resultado.error));
      return;
    }
    setErrores({});

    // 2. Quien usa el formulario guarda los datos (crear o editar).
    setEnviando(true);
    try {
      await guardar(resultado.data);
      setGuardado(true);
    } catch (error) {
      // 3. Un 422 de la API va junto a su campo; cualquier otro fallo, encima del formulario.
      if (error instanceof ErrorApi && error.estado === 422 && error.detalles) {
        setErrores(erroresDeApi(error.detalles));
      } else {
        setErrorGeneral(mensajeDeError(error));
      }
    } finally {
      setEnviando(false);
    }
  }

  return { valores, errores, errorGeneral, guardado, enviando, alCambiar, cambiarValor, alEnviar };
}
