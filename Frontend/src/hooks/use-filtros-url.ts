/**
 * use-filtros-url.ts
 * Hook para listados cuya página y filtros viven en la URL (?pagina=2&tipo=CURSO).
 * Cambiar la URL repinta la página, y con ella se repite la carga de datos.
 */

import { useSearchParams } from "react-router";

export function useFiltrosUrl() {
  const [parametros, setParametros] = useSearchParams();

  // Una página que no es un número válido cuenta como la 1.
  const pagina = Math.max(1, Number.parseInt(parametros.get("pagina") ?? "", 10) || 1);

  function leerFiltro(nombre: string) {
    return parametros.get(nombre) ?? "";
  }

  // Cambiar un filtro vuelve a la primera página. Un valor vacío quita el filtro.
  function cambiarFiltro(nombre: string, valor: string) {
    const nuevos = new URLSearchParams(parametros);
    if (valor) {
      nuevos.set(nombre, valor);
    } else {
      nuevos.delete(nombre);
    }
    nuevos.delete("pagina");
    setParametros(nuevos);
  }

  function cambiarPagina(nuevaPagina: number) {
    const nuevos = new URLSearchParams(parametros);
    nuevos.set("pagina", String(nuevaPagina));
    setParametros(nuevos);
  }

  return { pagina, leerFiltro, cambiarFiltro, cambiarPagina };
}
