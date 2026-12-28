/**
 * TablaGestion.tsx
 * Tabla de los listados del panel: recibe los títulos de las columnas y las filas (children).
 * En pantallas pequeñas se desplaza en horizontal.
 */

import type { ReactNode } from "react";

type Props = {
  columnas: string[];
  children: ReactNode;
};

function TablaGestion({ columnas, children }: Props) {
  return (
    <div className="table-responsive">
      <table className="table align-middle">
        <thead>
          <tr>
            {columnas.map((columna) => (
              <th key={columna} scope="col">
                {columna}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>{children}</tbody>
      </table>
    </div>
  );
}

export default TablaGestion;
