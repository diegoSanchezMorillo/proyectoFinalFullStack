/**
 * FilaCatalogo.tsx
 * Fila de la tabla de un catálogo con un elemento. "Renombrar" cambia el nombre por un campo
 * editable en la misma fila. Borrar solo aparece al ADMIN y pide confirmación. Tras cada
 * cambio avisa a la página con un texto.
 */

import { useState } from "react";

import { borrarElemento, renombrarElemento } from "../servicios/catalogos.servicio";
import type { ElementoCatalogo, RutaCatalogo } from "../tipos/catalogo";
import BotonBorrar from "./BotonBorrar";
import FormularioNombre from "./FormularioNombre";

type Props = {
  ruta: RutaCatalogo;
  elemento: ElementoCatalogo;
  puedeBorrar: boolean;
  alRenombrar: (aviso: string) => void;
  alBorrar: (aviso: string) => void;
};

function FilaCatalogo({ ruta, elemento, puedeBorrar, alRenombrar, alBorrar }: Props) {
  const [renombrando, setRenombrando] = useState(false);

  async function renombrar(nombre: string) {
    await renombrarElemento(ruta, elemento.id, nombre);
    setRenombrando(false);
    alRenombrar(`Se ha renombrado "${elemento.nombre}" como "${nombre}".`);
  }

  async function borrar() {
    await borrarElemento(ruta, elemento.id);
    alBorrar(`Se ha borrado "${elemento.nombre}".`);
  }

  return (
    <tr>
      <td>
        {renombrando ? (
          <FormularioNombre
            id={`nombre-${elemento.id}`}
            etiqueta={`Nuevo nombre de ${elemento.nombre}`}
            ocultarEtiqueta
            valorInicial={elemento.nombre}
            textoBoton="Guardar"
            alGuardar={renombrar}
            alCancelar={() => setRenombrando(false)}
          />
        ) : (
          elemento.nombre
        )}
      </td>
      <td>
        <div className="d-flex flex-wrap align-items-start gap-2">
          {!renombrando && (
            <button
              type="button"
              className="btn btn-sm btn-outline-primary"
              onClick={() => setRenombrando(true)}
            >
              Renombrar
            </button>
          )}
          {puedeBorrar && <BotonBorrar alConfirmar={borrar} />}
        </div>
      </td>
    </tr>
  );
}

export default FilaCatalogo;
