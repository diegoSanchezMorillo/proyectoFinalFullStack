/**
 * eslint.config.js
 * Configuración de ESLint: revisa la calidad del código (no el formato, que lo lleva Prettier).
 * Es .js (y no .mjs como en el backend) porque este proyecto ya es ESM ("type": "module").
 */

import js from "@eslint/js";
import prettier from "eslint-config-prettier";
import { defineConfig } from "eslint/config";
import reactHooks from "eslint-plugin-react-hooks";
import globals from "globals";
import tseslint from "typescript-eslint";

export default defineConfig(
  // 1. No se revisa el código compilado. node_modules ya lo ignora ESLint por defecto.
  { ignores: ["dist"] },

  // 2. Reglas recomendadas de JavaScript y de TypeScript (incluyen prohibir any y var).
  js.configs.recommended,
  tseslint.configs.recommended,

  // 3. Variables que existen en el navegador (window, document, fetch...).
  { languageOptions: { globals: globals.browser } },

  // 4. Apaga las reglas de formato que chocarían con Prettier.
  prettier,

  // 5. Reglas propias de AGENTS.md y de los hooks de React. Van después de Prettier
  //    porque este apaga "curly".
  {
    plugins: { "react-hooks": reactHooks },
    rules: {
      // Los hooks solo se llaman en el nivel superior de un componente o de otro hook.
      "react-hooks/rules-of-hooks": "error",
      // Avisa si a un useEffect le falta una dependencia en su array.
      "react-hooks/exhaustive-deps": "warn",
      // Variables y parámetros sin usar son error, salvo los que empiezan por _.
      "@typescript-eslint/no-unused-vars": ["error", { argsIgnorePattern: "^_" }],
      // Llaves siempre, aunque el if tenga una sola línea.
      curly: ["error", "all"],
    },
  },
);
