/**
 * FormularioPublicacion.tsx
 * Formulario de una publicación (título, resumen, contenido, categoría y localidades) para
 * crear y para editar. Pide las categorías y las localidades, valida con zod y muestra los
 * errores; qué hacer con los datos válidos lo decide quien lo usa, con alGuardar.
 */

import { useState, type ChangeEvent, type FormEvent } from "react";

import { useCarga } from "../hooks/use-carga";
import { esquemaPublicacion, type DatosPublicacion } from "../esquemas/publicacion.esquema";
import { listarCategorias } from "../servicios/categorias.servicio";
import { listarLocalidades } from "../servicios/localidades.servicio";
import { ErrorApi } from "../utilidades/error-api";
import {
  erroresDeApi,
  erroresDeZod,
  mensajeDeError,
  type ErroresFormulario,
} from "../utilidades/errores-formulario";
import CampoAreaTexto from "./CampoAreaTexto";
import CampoLocalidades from "./CampoLocalidades";
import CampoTexto from "./CampoTexto";
import EstadoCarga from "./EstadoCarga";
import SelectFiltro from "./SelectFiltro";

// Los valores tal como están en el formulario: la categoría es el texto del desplegable.
export type ValoresPublicacion = {
  titulo: string;
  resumen: string;
  contenido: string;
  categoriaId: string;
  localidades: number[];
};

type Props = {
  valoresIniciales?: ValoresPublicacion;
  textoBoton: string;
  alGuardar: (datos: DatosPublicacion) => Promise<void>;
};

const VALORES_VACIOS: ValoresPublicacion = {
  titulo: "",
  resumen: "",
  contenido: "",
  categoriaId: "",
  localidades: [],
};

function FormularioPublicacion({
  valoresIniciales = VALORES_VACIOS,
  textoBoton,
  alGuardar,
}: Props) {
  // Las opciones de los desplegables. Sin ellas el formulario no se puede rellenar.
  const categorias = useCarga(listarCategorias);
  const localidades = useCarga(listarLocalidades);

  const [valores, setValores] = useState(valoresIniciales);
  const [errores, setErrores] = useState<ErroresFormulario>({});
  const [errorGeneral, setErrorGeneral] = useState("");
  const [guardado, setGuardado] = useState(false);
  const [enviando, setEnviando] = useState(false);

  function alCambiar(evento: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) {
    setValores({ ...valores, [evento.target.name]: evento.target.value });
  }

  async function alEnviar(evento: FormEvent) {
    evento.preventDefault();
    setErrorGeneral("");
    setGuardado(false);

    // 1. Se valida en el navegador antes de molestar a la API.
    const resultado = esquemaPublicacion.safeParse(valores);
    if (!resultado.success) {
      setErrores(erroresDeZod(resultado.error));
      return;
    }
    setErrores({});

    // 2. Quien usa el formulario guarda los datos (crear o editar).
    setEnviando(true);
    try {
      await alGuardar(resultado.data);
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

  return (
    <EstadoCarga
      cargando={categorias.cargando || localidades.cargando}
      error={categorias.error ?? localidades.error}
    >
      <form onSubmit={alEnviar} noValidate>
        {guardado && (
          <div className="alert alert-success" role="status">
            Guardado correctamente.
          </div>
        )}
        {errorGeneral && (
          <div className="alert alert-danger" role="alert">
            {errorGeneral}
          </div>
        )}

        <CampoTexto
          nombre="titulo"
          etiqueta="Título"
          valor={valores.titulo}
          alCambiar={alCambiar}
          error={errores.titulo}
        />
        <CampoAreaTexto
          nombre="resumen"
          etiqueta="Resumen"
          filas={3}
          longitudMaxima={300}
          valor={valores.resumen}
          alCambiar={alCambiar}
          error={errores.resumen}
        />
        <CampoAreaTexto
          nombre="contenido"
          etiqueta="Contenido"
          filas={10}
          longitudMaxima={10000}
          valor={valores.contenido}
          alCambiar={alCambiar}
          error={errores.contenido}
        />

        <div className="mb-3">
          <SelectFiltro
            id="categoriaId"
            etiqueta="Categoría"
            textoTodas="Elige una categoría"
            opciones={categorias.datos ?? []}
            valor={valores.categoriaId}
            alCambiar={(valor) => setValores({ ...valores, categoriaId: valor })}
            error={errores.categoriaId}
          />
        </div>

        <CampoLocalidades
          localidades={localidades.datos ?? []}
          seleccionadas={valores.localidades}
          alCambiar={(ids) => setValores({ ...valores, localidades: ids })}
          error={errores.localidades}
        />

        <button type="submit" className="btn btn-primary" disabled={enviando}>
          {enviando ? "Guardando..." : textoBoton}
        </button>
      </form>
    </EstadoCarga>
  );
}

export default FormularioPublicacion;
