/**
 * respuesta-falsa.ts
 * Crea una respuesta como la que devolvería fetch, para simular la API en los tests.
 */

export function respuestaFalsa(estado: number, cuerpo?: unknown) {
  return new Response(cuerpo === undefined ? null : JSON.stringify(cuerpo), { status: estado });
}
