/**
 * preparar.ts
 * Se ejecuta antes de los tests: activa las comprobaciones de jest-dom (toBeInTheDocument...)
 * y limpia lo que cada test pinta en pantalla.
 */

import "@testing-library/jest-dom/vitest";
import { cleanup } from "@testing-library/react";
import { afterEach } from "vitest";

afterEach(() => {
  cleanup();
});
