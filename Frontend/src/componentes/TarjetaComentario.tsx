/**
 * TarjetaComentario.tsx
 * Un comentario aprobado: autor, fecha y texto.
 */

import type { Comentario } from "../tipos/comentario";
import { formatearFecha } from "../utilidades/formatear-fecha";

type Props = {
  comentario: Comentario;
};

function TarjetaComentario({ comentario }: Props) {
  return (
    <article className="border-bottom py-3">
      <p className="mb-1">
        <strong>{comentario.autor.nombre}</strong>
        {" · "}
        <time className="text-body-secondary" dateTime={comentario.creadoEn}>
          {formatearFecha(comentario.creadoEn)}
        </time>
      </p>
      <div className="texto-con-saltos mb-0">{comentario.contenido}</div>
    </article>
  );
}

export default TarjetaComentario;
