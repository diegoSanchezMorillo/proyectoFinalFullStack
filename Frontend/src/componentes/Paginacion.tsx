/**
 * Paginacion.tsx
 * Botones para pasar a la página anterior o siguiente de un listado.
 * No sabe de dónde vienen los datos: solo recibe la página y avisa de cuál se pide.
 */

type Props = {
  pagina: number;
  totalPaginas: number;
  alCambiar: (pagina: number) => void;
};

function Paginacion({ pagina, totalPaginas, alCambiar }: Props) {
  if (totalPaginas <= 1) {
    return null;
  }

  return (
    <nav aria-label="Paginación" className="d-flex justify-content-between align-items-center mt-4">
      <button
        type="button"
        className="btn btn-outline-primary"
        disabled={pagina <= 1}
        onClick={() => alCambiar(pagina - 1)}
      >
        Anterior
      </button>
      <span>
        Página {pagina} de {totalPaginas}
      </span>
      <button
        type="button"
        className="btn btn-outline-primary"
        disabled={pagina >= totalPaginas}
        onClick={() => alCambiar(pagina + 1)}
      >
        Siguiente
      </button>
    </nav>
  );
}

export default Paginacion;
