/**
 * FormularioConvocatoria.tsx
 * Formulario de una convocatoria para crear y para editar. Pide las categorías y las
 * localidades, y la validación y el envío los lleva useFormulario. Qué hacer con los datos
 * válidos lo decide quien lo usa, con alGuardar.
 */

import { OPCIONES_TIPO } from "../config/constantes";
import { esquemaConvocatoria, type DatosConvocatoria } from "../esquemas/convocatoria.esquema";
import { useCarga } from "../hooks/use-carga";
import { useFormulario } from "../hooks/use-formulario";
import { listarCategorias } from "../servicios/categorias.servicio";
import { listarLocalidades } from "../servicios/localidades.servicio";
import CampoAreaTexto from "./CampoAreaTexto";
import CampoLocalidades from "./CampoLocalidades";
import CampoTexto from "./CampoTexto";
import EstadoCarga from "./EstadoCarga";
import SelectFiltro from "./SelectFiltro";

// Los valores tal como están en el formulario: el tipo y la categoría son el texto del
// desplegable y las fechas son días ("2027-01-31").
export type ValoresConvocatoria = {
  titulo: string;
  descripcion: string;
  tipo: string;
  organismo: string;
  enlace: string;
  fechaInicio: string;
  fechaLimite: string;
  categoriaId: string;
  localidades: number[];
};

type Props = {
  valoresIniciales?: ValoresConvocatoria;
  textoBoton: string;
  alGuardar: (datos: DatosConvocatoria) => Promise<void>;
};

const VALORES_VACIOS: ValoresConvocatoria = {
  titulo: "",
  descripcion: "",
  tipo: "",
  organismo: "",
  enlace: "",
  fechaInicio: "",
  fechaLimite: "",
  categoriaId: "",
  localidades: [],
};

function FormularioConvocatoria({
  valoresIniciales = VALORES_VACIOS,
  textoBoton,
  alGuardar,
}: Props) {
  // Las opciones de los desplegables. Sin ellas el formulario no se puede rellenar.
  const categorias = useCarga(listarCategorias);
  const localidades = useCarga(listarLocalidades);

  const { valores, errores, errorGeneral, guardado, enviando, alCambiar, cambiarValor, alEnviar } =
    useFormulario(esquemaConvocatoria, valoresIniciales, alGuardar);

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
          nombre="descripcion"
          etiqueta="Descripción"
          filas={8}
          longitudMaxima={5000}
          valor={valores.descripcion}
          alCambiar={alCambiar}
          error={errores.descripcion}
        />

        <div className="mb-3">
          <SelectFiltro
            id="tipo"
            etiqueta="Tipo"
            textoTodas="Elige un tipo"
            opciones={OPCIONES_TIPO}
            valor={valores.tipo}
            alCambiar={(valor) => cambiarValor("tipo", valor)}
            error={errores.tipo}
          />
        </div>

        <CampoTexto
          nombre="organismo"
          etiqueta="Organismo"
          valor={valores.organismo}
          alCambiar={alCambiar}
          error={errores.organismo}
        />
        <CampoTexto
          nombre="enlace"
          etiqueta="Enlace (opcional)"
          valor={valores.enlace}
          alCambiar={alCambiar}
          error={errores.enlace}
        />

        <div className="row">
          <div className="col-12 col-sm-6">
            <CampoTexto
              nombre="fechaInicio"
              etiqueta="Fecha de inicio"
              tipo="date"
              valor={valores.fechaInicio}
              alCambiar={alCambiar}
              error={errores.fechaInicio}
            />
          </div>
          <div className="col-12 col-sm-6">
            <CampoTexto
              nombre="fechaLimite"
              etiqueta="Fecha límite"
              tipo="date"
              valor={valores.fechaLimite}
              alCambiar={alCambiar}
              error={errores.fechaLimite}
            />
          </div>
        </div>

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

export default FormularioConvocatoria;
