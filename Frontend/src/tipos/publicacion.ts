/**
 * publicacion.ts
 * Tipos de las publicaciones y de las categorías y localidades que las acompañan.
 */

export type Categoria = {
  id: number;
  nombre: string;
  slug: string;
};

export type Localidad = {
  id: number;
  nombre: string;
};

// Publicación tal como llega en el listado: sin el contenido completo.
export type Publicacion = {
  id: number;
  titulo: string;
  slug: string;
  resumen: string;
  imagen: string | null;
  fechaPublicacion: string | null;
  autor: { id: number; nombre: string };
  categoria: Categoria;
  localidades: Localidad[];
};

// El detalle añade el contenido.
export type PublicacionDetalle = Publicacion & { contenido: string };
