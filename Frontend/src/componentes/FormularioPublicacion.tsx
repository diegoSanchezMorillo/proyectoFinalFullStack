/**
 * FormularioPublicacion.tsx
 * Formulario de una publicación (título, resumen, contenido, categoría y localidades) para
 * crear y para editar. Pide las categorías y las localidades, valida con zod y muestra los
 * errores; qué hacer con los datos válidos lo decide quien lo usa, con alGuardar.
 */

import { useCarga } from "../hooks/use-carga";
import { useFormulario } from "../hooks/use-formulario";
import { esquemaPublicacion, type DatosPublicacion } from "../esquemas/publicacion.esquema";
import { listarCategorias } from "../servicios/categorias.servicio";
import { listarLocalidades } from "../servicios/localidades.servicio";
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

  const { valores, errores, errorGeneral, guardado, enviando, alCambiar, cambiarValor, alEnviar } =
    useFormulario(esquemaPublicacion, valoresIniciales, alGuardar);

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
            alCambiar={(valor) => cambiarValor("categoriaId", valor)}
            error={errores.categoriaId}
          />
        </div>

        <CampoLocalidades
          localidades={localidades.datos ?? []}
          seleccionadas={valores.localidades}
          alCambiar={(ids) => cambiarValor("localidades", ids)}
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
