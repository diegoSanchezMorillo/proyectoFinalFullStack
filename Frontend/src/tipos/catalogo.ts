/**
 * catalogo.ts
 * Tipos de los catálogos (categorías y localidades), que se gestionan igual: una lista de nombres.
 */

// Un elemento de un catálogo. Una categoría trae además su slug, que el frontend no usa aquí.
export type ElementoCatalogo = {
  id: number;
  nombre: string;
};

// Las rutas de la API de cada catálogo.
export type RutaCatalogo = "/categorias" | "/localidades";
