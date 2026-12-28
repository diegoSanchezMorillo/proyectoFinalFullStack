/**
 * GestionCatalogo.tsx
 * Pantalla de gestión de un catálogo (categorías o localidades, que se gestionan igual): un
 * formulario para añadir, la tabla con renombrar y borrar, y la paginación en la URL. Recibe la
 * ruta de la API y los textos, y cada pestaña del panel la usa con los suyos.
 */

import { useCallback, useState } from "react";

import EstadoCarga from "../../componentes/EstadoCarga";
import FilaCatalogo from "../../componentes/FilaCatalogo";
import FormularioNombre from "../../componentes/FormularioNombre";
import Paginacion from "../../componentes/Paginacion";
import TablaGestion from "../../componentes/TablaGestion";
import { useSesion } from "../../contextos/contexto-sesion";
import { useCarga } from "../../hooks/use-carga";
import { useFiltrosUrl } from "../../hooks/use-filtros-url";
import { crearElemento, listarCatalogo } from "../../servicios/catalogos.servicio";
import type { RutaCatalogo } from "../../tipos/catalogo";
import { despuesDeBorrar } from "../../utilidades/despues-de-borrar";
import { contarPaginas } from "../../utilidades/contar-paginas";

type Props = {
  ruta: RutaCatalogo;
  titulo: string;
  singular: string;
};

const COLUMNAS = ["Nombre", "Acciones"];

function GestionCatalogo({ ruta, titulo, singular }: Props) {
  const { usuario } = useSesion();
  const { pagina, cambiarPagina } = useFiltrosUrl();

  // Lo último que se ha hecho, para avisarlo, y un contador que vacía el formulario de alta.
  const [aviso, setAviso] = useState("");
  const [altas, setAltas] = useState(0);

  const pedir = useCallback(() => listarCatalogo(ruta, pagina), [ruta, pagina]);
  const { datos, cargando, error, recargar } = useCarga(pedir);

  const elementos = datos?.datos ?? [];
  const totalPaginas = contarPaginas(datos?.meta);
  const esAdmin = usuario?.rol === "ADMIN";

  async function crear(nombre: string) {
    await crearElemento(ruta, nombre);
    setAviso(`Se ha añadido "${nombre}".`);
    setAltas(altas + 1);
    recargar();
  }

  function alRenombrar(texto: string) {
    setAviso(texto);
    recargar();
  }

  function alBorrar(texto: string) {
    setAviso(texto);
    despuesDeBorrar(elementos.length, pagina, cambiarPagina, recargar);
  }

  return (
    <>
      <h2 className="h4 mb-2">{titulo}</h2>
      <p className="text-body-secondary">
        No se puede borrar una {singular} que tenga publicaciones o convocatorias.{" "}
        {esAdmin ? "" : "Solo un ADMIN puede borrar."}
      </p>

      <div className="mb-4">
        {/* Al cambiar la key (tras añadir), React crea el formulario de nuevo y queda vacío. */}
        <FormularioNombre
          key={altas}
          id="nombre-nuevo"
          etiqueta={`Nueva ${singular}`}
          textoBoton="Añadir"
          alGuardar={crear}
        />
      </div>

      {aviso && (
        <div className="alert alert-success" role="status">
          {aviso}
        </div>
      )}

      <EstadoCarga
        cargando={cargando}
        error={error}
        vacio={elementos.length === 0}
        mensajeVacio={`Todavía no hay ${titulo.toLowerCase()}.`}
      >
        <TablaGestion columnas={COLUMNAS}>
          {elementos.map((elemento) => (
            <FilaCatalogo
              key={elemento.id}
              ruta={ruta}
              elemento={elemento}
              puedeBorrar={esAdmin}
              alRenombrar={alRenombrar}
              alBorrar={alBorrar}
            />
          ))}
        </TablaGestion>
        <Paginacion pagina={pagina} totalPaginas={totalPaginas} alCambiar={cambiarPagina} />
      </EstadoCarga>
    </>
  );
}

export default GestionCatalogo;
