/**
 * SelectFiltro.tsx
 * Desplegable con su etiqueta, para filtros y para formularios. La primera opción deja el valor
 * vacío. Recibe las opciones, avisa del valor elegido y, si hay error, lo muestra.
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
  error?: string;
};

function SelectFiltro({ id, etiqueta, textoTodas, opciones, valor, alCambiar, error }: Props) {
  return (
    <>
      <label htmlFor={id} className="form-label">
        {etiqueta}
      </label>
      <select
        id={id}
        className={error ? "form-select is-invalid" : "form-select"}
        aria-invalid={error ? true : undefined}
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
      {error && <div className="invalid-feedback">{error}</div>}
    </>
  );
}

export default SelectFiltro;
