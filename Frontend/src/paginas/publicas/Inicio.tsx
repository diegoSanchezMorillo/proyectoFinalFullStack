/**
 * Inicio.tsx
 * Página de inicio: presentación del programa, las convocatorias que cierran pronto y las
 * últimas publicaciones.
 */

import { Link } from "react-router";

import EstadoCarga from "../../componentes/EstadoCarga";
import TarjetaConvocatoria from "../../componentes/TarjetaConvocatoria";
import TarjetaPublicacion from "../../componentes/TarjetaPublicacion";
import { ELEMENTOS_EN_INICIO } from "../../config/constantes";
import { useCarga } from "../../hooks/use-carga";
import { listarProximasACerrar } from "../../servicios/convocatorias.servicio";
import { listarPublicaciones } from "../../servicios/publicaciones.servicio";
import { useTitulo } from "../../hooks/use-titulo";

// Peticiones fijas: se definen fuera del componente para que no cambien en cada render.
function pedirProximas() {
  return listarProximasACerrar(ELEMENTOS_EN_INICIO);
}

function pedirUltimas() {
  return listarPublicaciones({ pagina: 1, limite: ELEMENTOS_EN_INICIO });
}

function Inicio() {
  useTitulo("");
  const {
    datos: proximas,
    cargando: cargandoProximas,
    error: errorProximas,
  } = useCarga(pedirProximas);
  const { datos: ultimas, cargando: cargandoUltimas, error: errorUltimas } = useCarga(pedirUltimas);

  return (
    <>
      <section className="py-4 mb-5 border-bottom">
        <h1 className="display-5">Conexión Rural</h1>
        <p className="lead">
          Programa de difusión para reducir la brecha digital en la Sierra Sur: noticias, cursos,
          ayudas y subvenciones.
        </p>
        <div className="d-flex flex-wrap gap-2">
          <Link to="/publicaciones" className="btn btn-primary">
            Ver publicaciones
          </Link>
          <Link to="/convocatorias" className="btn btn-outline-primary">
            Ver convocatorias
          </Link>
        </div>
      </section>

      <section className="mb-5" aria-labelledby="titulo-cierran-pronto">
        <h2 id="titulo-cierran-pronto" className="h3 mb-3">
          Cierran pronto
        </h2>
        <EstadoCarga
          cargando={cargandoProximas}
          error={errorProximas}
          vacio={proximas?.datos.length === 0}
          mensajeVacio="Ninguna convocatoria cierra en los próximos días."
        >
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
            {proximas?.datos.map((convocatoria) => (
              <div className="col" key={convocatoria.id}>
                <TarjetaConvocatoria convocatoria={convocatoria} />
              </div>
            ))}
          </div>
        </EstadoCarga>
      </section>

      <section aria-labelledby="titulo-ultimas-publicaciones">
        <h2 id="titulo-ultimas-publicaciones" className="h3 mb-3">
          Últimas publicaciones
        </h2>
        <EstadoCarga
          cargando={cargandoUltimas}
          error={errorUltimas}
          vacio={ultimas?.datos.length === 0}
          mensajeVacio="Todavía no hay publicaciones."
        >
          <div className="row row-cols-1 row-cols-md-2 row-cols-lg-3 g-4">
            {ultimas?.datos.map((publicacion) => (
              <div className="col" key={publicacion.id}>
                <TarjetaPublicacion publicacion={publicacion} />
              </div>
            ))}
          </div>
        </EstadoCarga>
      </section>
    </>
  );
}

export default Inicio;
