# Frontend de Conexión Rural

SPA en React para Conexión Rural, un programa de difusión sobre la brecha digital rural en la Sierra
Sur: noticias, cursos, ayudas y subvenciones. Consume la API REST del backend (carpeta `Backend/`).
Es un proyecto final del Máster Full Stack.

## Qué hace

- **Público:** inicio, listado y detalle de publicaciones y de convocatorias (con filtros y
  paginación guardados en la URL), registro e inicio de sesión.
- **Usuario con sesión:** comenta publicaciones y convocatorias abiertas, y gestiona sus
  comentarios en `/mis-comentarios` (ver estado, editar y borrar).
- **Panel (`/panel`, solo EDITOR y ADMIN):** gestión de publicaciones (con imagen y estados),
  convocatorias, moderación de comentarios, categorías y localidades.

## Tecnologías

- React 19, TypeScript estricto y Vite
- React Router 8 para las rutas, con rutas protegidas por sesión y por rol
- Bootstrap 5 (solo su CSS) y un tema propio en `src/estilos/tema.css`
- zod para validar los formularios, que se escriben a mano con `useState`
- `fetch` con un cliente propio (`src/servicios/cliente-api.ts`), sin librerías de peticiones
- Vitest, React Testing Library y jsdom para los tests
- ESLint y Prettier

## Requisitos

- Node 22.22 o superior
- La API del backend en marcha. Cómo arrancarla se explica en el README del backend.

## Instalación y arranque

Los comandos se ejecutan dentro de `Frontend/`.

1. Instalar las dependencias: `npm install`
2. Crear el fichero de entorno copiando la plantilla: `cp .env.example .env`
3. Comprobar que `VITE_URL_API` apunta a la API (por defecto `http://localhost:3000/api/v1`)
4. Arrancar: `npm run dev`. La aplicación queda en `http://localhost:3001`

El puerto 3001 es fijo: es el único que la API permite por CORS. Si está ocupado, Vite falla en
lugar de usar otro.

## Scripts

| Comando           | Qué hace                                 |
| ----------------- | ---------------------------------------- |
| `npm run dev`     | Servidor de desarrollo en el puerto 3001 |
| `npm run build`   | Comprueba los tipos y compila a `dist/`  |
| `npm run preview` | Sirve la versión compilada               |
| `npm test`        | Ejecuta los tests una vez                |
| `npm run lint`    | Revisa el código con ESLint              |
| `npm run format`  | Da formato con Prettier                  |

## Usuarios de prueba

La semilla del backend crea tres usuarios, todos con la contraseña `Prueba1234`:

| Email                     | Rol     | Acceso                      |
| ------------------------- | ------- | --------------------------- |
| `vecino@conexionrural.es` | USUARIO | Comentar                    |
| `editor@conexionrural.es` | EDITOR  | Panel, sin borrar           |
| `admin@conexionrural.es`  | ADMIN   | Panel completo, con borrado |

## Rutas

| Ruta                                      | Acceso         |
| ----------------------------------------- | -------------- |
| `/`                                       | Público        |
| `/publicaciones`, `/publicaciones/:id`    | Público        |
| `/convocatorias`, `/convocatorias/:id`    | Público        |
| `/login`, `/registro`                     | Público        |
| `/mis-comentarios`                        | Con sesión     |
| `/panel/publicaciones`                    | EDITOR y ADMIN |
| `/panel/convocatorias`                    | EDITOR y ADMIN |
| `/panel/comentarios`                      | EDITOR y ADMIN |
| `/panel/categorias`, `/panel/localidades` | EDITOR y ADMIN |

Ocultar botones o rutas según el rol es solo comodidad de la interfaz. La seguridad real la pone la
API, y la aplicación muestra sus errores (403, 409, 422, 429) como mensajes claros.

## Conexión con la API

- El cliente añade la URL base y, si hay sesión, la cabecera `Authorization: Bearer`.
- El token JWT (dura 2 horas) y el usuario se guardan en `localStorage` y los expone el contexto de
  sesión (`useSesion`).
- Con un 401 por token caducado o inválido, se cierra la sesión y se lleva al login.
- Las respuestas llegan como `{ datos, mensaje }`, los listados con `meta` de paginación y los
  errores como `{ error: { codigo, mensaje, detalles? } }`. El cliente convierte los errores en un
  `ErrorApi`.

## Estructura

```
src/
  config/        constantes y variables de entorno
  servicios/     cliente de la API y una función por operación
  contextos/     sesión (token y usuario)
  hooks/         useCarga, useFormulario, useFiltrosUrl y useTitulo
  esquemas/      esquemas zod de los formularios
  componentes/   piezas reutilizables (menú, tarjetas, campos, tablas, paginación…)
  paginas/       publicas/, usuario/ y panel/
  rutas/         definición de rutas
  utilidades/    funciones compartidas
  tipos/         tipos de los datos de la API
  pruebas/       tests, con la misma estructura que src/, y sus ayudantes
```

Las páginas no llaman a `fetch`: usan las funciones de `servicios/`. Los componentes de
presentación no conocen la API.

## Tests

`npm test` ejecuta todos los tests una vez. La API se simula con `fetch` falso, así que no hacen
peticiones reales y no necesitan el backend. Comprueban el cliente de la API, la sesión y las rutas
protegidas, el inicio de sesión y el registro, y los tres recursos (publicaciones, convocatorias y
comentarios), tanto en la parte pública como en el panel.

## Límites conocidos

- Los desplegables de categorías y localidades piden como máximo 100 elementos a la API.
- El contenido de las publicaciones es texto plano, sin formato.
