/**
 * SelectFiltro.tsx
 * Desplegable con su etiqueta para filtrar un listado. La primera opción deja el filtro vacío.
 * Sirve para cualquier filtro: recibe las opciones y avisa del valor elegido.
 */

export type OpcionFiltro = {
  id: string | number;
  nombre: string;
};

type Props = {
  id: string;
  etiqueta: string;
  textoTodas: string;
  opciones: OpcionFiltro[];
  valor: string;
  alCambiar: (valor: string) => void;
};

function SelectFiltro({ id, etiqueta, textoTodas, opciones, valor, alCambiar }: Props) {
  return (
    <>
      <label htmlFor={id} className="form-label">
        {etiqueta}
      </label>
      <select
        id={id}
        className="form-select"
        value={valor}
        onChange={(evento) => alCambiar(evento.target.value)}
      >
        <option value="">{textoTodas}</option>
        {opciones.map((opcion) => (
          <option key={opcion.id} value={opcion.id}>
            {opcion.nombre}
          </option>
        ))}
      </select>
    </>
  );
}

export default SelectFiltro;
