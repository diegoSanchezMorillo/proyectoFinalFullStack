# Conexión Rural

Aplicación web de **Conexión Rural**, un programa de difusión sobre la brecha digital rural en la
Sierra Sur: noticias, cursos, ayudas y subvenciones. Es el proyecto final del Máster Full Stack.

El repositorio tiene dos servicios independientes que hablan por HTTP:

| Carpeta     | Qué es                               | Puerto | Documentación                            |
| ----------- | ------------------------------------ | ------ | ---------------------------------------- |
| `Backend/`  | API REST con Express, Prisma y MySQL | 3000   | [Backend/README.md](Backend/README.md)   |
| `Frontend/` | SPA en React con Vite y TypeScript   | 3001   | [Frontend/README.md](Frontend/README.md) |

## Qué permite hacer

- **Cualquier visitante:** leer publicaciones y convocatorias, filtrarlas, registrarse e iniciar
  sesión.
- **Usuario registrado:** comentar y gestionar sus propios comentarios.
- **Editor y administrador:** gestionar publicaciones, convocatorias, categorías y localidades, y
  moderar comentarios. Borrar contenido es solo del administrador.

## Puesta en marcha

Hace falta Node.js 22.22 o superior, Git y MySQL 8 (el README del backend explica cómo levantarlo
con Docker). El orden importa: primero la API y después la web.

1. Clonar el repositorio:

   ```bash
   git clone https://github.com/diegoSanchezMorillo/proyectoFinalFullStack.git
   cd proyectoFinalFullStack
   ```

2. **Backend:** seguir la sección "Puesta en marcha" de [Backend/README.md](Backend/README.md)
   (`.env`, dependencias, MySQL, migraciones y semilla). Al terminar, la API responde en
   <http://localhost:3000/api/v1/salud> y su documentación Swagger está en
   <http://localhost:3000/api/docs>.

3. **Frontend:** seguir "Instalación y arranque" de [Frontend/README.md](Frontend/README.md). Al
   terminar, la web está en <http://localhost:3001>.

El frontend usa el puerto 3001 porque es el único origen que la API permite por CORS.

## Usuarios de prueba

La semilla del backend crea tres usuarios, todos con la contraseña `Prueba1234`:

| Email                     | Rol     |
| ------------------------- | ------- |
| `vecino@conexionrural.es` | USUARIO |
| `editor@conexionrural.es` | EDITOR  |
| `admin@conexionrural.es`  | ADMIN   |

## Tecnologías

- **Backend:** Node.js, Express 5, TypeScript, MySQL, Prisma 7, JWT, bcryptjs, zod, multer, cors,
  helmet y Swagger.
- **Frontend:** React 19, TypeScript, Vite, React Router 8, Bootstrap 5 (solo CSS), zod, Vitest y
  React Testing Library.

## Autenticación y permisos

La API da un token JWT al iniciar sesión (dura 2 horas) y el frontend lo envía en cada petición
privada. Hay tres roles (`USUARIO`, `EDITOR` y `ADMIN`). La web oculta lo que cada rol no puede
hacer, pero la seguridad real la pone la API, que comprueba el rol en cada ruta.
