# API Conexión Rural

API REST para **Conexión Rural**, un programa de difusión sobre la brecha digital rural en la
Sierra Sur: noticias, cursos, ayudas y subvenciones. Es el proyecto final de API del Máster Full
Stack. Funciona como un CMS sin interfaz y lo consume el frontend en React de la carpeta
`Frontend/` de este mismo repositorio.

## Tecnologías

Node.js, Express 5, TypeScript, MySQL, Prisma 7, JWT, bcryptjs, zod, multer, cors, helmet y
Swagger.

## Requisitos

- Node.js 22.13 o superior
- Git
- MySQL 8: con Docker (recomendado) o instalado en el equipo

## Puesta en marcha

### 1. Clonar el repositorio

```bash
git clone https://github.com/diegoSanchezMorillo/proyectoFinalFullStack.git
cd proyectoFinalFullStack/Backend
```

### 2. Crear el fichero `.env`

Hay que hacerlo **antes de instalar**, porque la instalación ya lee estas variables.

```bash
cp .env.example .env
```

En Windows: `copy .env.example .env`.

| Variable | Para qué sirve |
|---|---|
| `PUERTO` | Puerto de la API (3000) |
| `MYSQL_ROOT_PASSWORD` | Contraseña del MySQL de Docker |
| `MYSQL_DATABASE` | Nombre de la base de datos |
| `DATABASE_URL` | Conexión de Prisma, con la misma contraseña y base de datos |
| `JWT_SECRET` | Clave para firmar los tokens: un texto largo y aleatorio |
| `ORIGEN_FRONTEND` | Opcional. Origen permitido por CORS (`http://localhost:3001`) |

La contraseña no puede llevar `@`, `:` ni `/`, porque rompen la `DATABASE_URL`. Para generar el
`JWT_SECRET`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

### 3. Instalar las dependencias

```bash
npm install
```

### 4. Preparar MySQL

**Opción A, con Docker:**

```bash
docker compose up -d
```

La primera vez, MySQL tarda unos segundos en estar listo. Usa el puerto 3306, así que no puede
haber otro MySQL funcionando en él.

**Opción B, sin Docker:** con un MySQL 8 ya instalado, crear la base de datos y poner en
`DATABASE_URL` el usuario y la contraseña propios.

```sql
CREATE DATABASE conexion_rural;
```

```
DATABASE_URL="mysql://usuario:contraseña@localhost:3306/conexion_rural"
```

### 5. Crear las tablas y cargar los datos de ejemplo

```bash
npx prisma migrate deploy
npm run semilla
```

La semilla **borra todos los datos** antes de cargar los de ejemplo.

### 6. Arrancar la API

```bash
npm run dev
```

O compilada:

```bash
npm run build
npm start
```

Para comprobar que funciona: <http://localhost:3000/api/v1/salud>.

## Documentación de la API

Con la API arrancada, en <http://localhost:3000/api/docs> (Swagger) están todos los endpoints, con
ejemplos y posibles errores. La especificación en JSON está en `/api/docs.json`.

Para las rutas privadas: hacer login en `POST /auth/login`, copiar el token y pegarlo en el botón
**Authorize**. El token dura 2 horas.

Los ids cambian cada vez que se ejecuta la semilla. Antes de usar los ejemplos, conviene consultar
`GET /categorias` y `GET /localidades`.

## Usuarios de prueba

Todos con la contraseña `Prueba1234`.

| Email | Rol |
|---|---|
| `admin@conexionrural.es` | `ADMIN` |
| `editor@conexionrural.es` | `EDITOR` |
| `vecino@conexionrural.es` | `USUARIO` |

## Recursos y permisos

Todas las rutas empiezan por `/api/v1`.

| Recurso | Público | Con permisos |
|---|---|---|
| `/auth` | Registro y login | |
| `/publicaciones` | Ver las publicadas | `EDITOR` las suyas y `ADMIN` todas; borrar, `ADMIN` |
| `/convocatorias` | Ver y próximas a cerrar | `EDITOR` las suyas y `ADMIN` todas; borrar, `ADMIN` |
| `/comentarios` | Ver los aprobados | Escribir con sesión; moderar, `EDITOR` y `ADMIN` |
| `/categorias`, `/localidades` | Ver | Crear y editar, `EDITOR` y `ADMIN`; borrar, `ADMIN` |

Algunas reglas:

- Una publicación nace como borrador y necesita imagen para publicarse o programarse.
- El estado de una convocatoria se calcula con sus fechas, y las cerradas no se pueden editar ni
  comentar.
- Los comentarios se revisan antes de verse, con un máximo de 5 por usuario y hora.

## Base de datos

![Diagrama entidad-relación](docs/diagrama-er.png)

## Estructura

```
src/
  config/         variables de entorno, Prisma y Swagger
  rutas/          cadena de middlewares de cada endpoint y su documentación
  controladores/  reciben la petición y responden
  servicios/      reglas de negocio y acceso a la base de datos
  esquemas/       validación con zod
  middlewares/    autenticación, permisos, validación, imágenes y errores
  utilidades/     funciones compartidas
prisma/           esquema, migraciones y semilla
```

Las imágenes subidas se guardan en `uploads/` y se ven en `/uploads/...`.

## Despliegue

La API se puede desplegar en cualquier servidor con Node.js y acceso a una base de datos MySQL.
Lo que sigue son los pasos genéricos; no depende de un proveedor concreto.

### Qué hace falta

- Node.js 22.13 o superior
- Una base de datos MySQL 8 accesible desde el servidor, ya creada y vacía
- Un sitio donde guardar las imágenes subidas, que no se borre al reiniciar (ver más abajo)

### Variables de entorno

En un servidor no hace falta subir un fichero `.env`: las variables se definen en el panel del
proveedor o en el sistema. Tienen que estar definidas **antes de instalar**, porque `npm ci`
genera el cliente de Prisma y ese paso ya las lee. Son las mismas que en desarrollo, con estos
valores:

| Variable          | Valor en producción                                                          |
| ----------------- | ---------------------------------------------------------------------------- |
| `PUERTO`          | El puerto en el que escucha la API (muchos proveedores lo asignan ellos)     |
| `DATABASE_URL`    | `mysql://usuario:contraseña@servidor:3306/base_de_datos` de la base de datos |
| `JWT_SECRET`      | Un secreto **nuevo**, largo y aleatorio. No se reutiliza el de desarrollo    |
| `ORIGEN_FRONTEND` | La dirección real del frontend, por ejemplo `https://mi-dominio.es`          |

`MYSQL_ROOT_PASSWORD` y `MYSQL_DATABASE` solo las usa el `docker-compose.yml` de desarrollo y no
hacen falta en producción. Si `ORIGEN_FRONTEND` no coincide con la dirección desde la que se abre
la web, el navegador bloquea las peticiones por CORS.

### Pasos

Dentro de la carpeta `Backend/` del servidor:

```bash
npm ci --include=dev
npm run build
npx prisma migrate deploy
npm start
```

1. `npm ci --include=dev` instala las dependencias exactas de `package-lock.json`. Se incluyen las
   de desarrollo porque `build` necesita TypeScript y sus tipos, y las migraciones necesitan
   Prisma. Con `NODE_ENV=production`, sin `--include=dev` no se instalan y `build` falla.
2. `npm run build` compila TypeScript a la carpeta `dist/`.
3. `npx prisma migrate deploy` crea las tablas en la base de datos. Solo aplica las migraciones
   que faltan, así que se puede repetir en cada despliegue.
4. `npm start` arranca la API compilada (`dist/servidor.js`).

Los comandos se lanzan desde `Backend/`, porque la API busca la carpeta `uploads/` en la carpeta
desde la que se arranca.

### Datos de ejemplo

**No se ejecuta `npm run semilla` en producción**: borra todos los datos antes de cargar los de
ejemplo. Si se quiere una demo con los usuarios de prueba, se lanza una sola vez, en una base de
datos recién creada y sabiendo que no se podrá deshacer. Hay que cambiar o borrar esas cuentas
antes de abrirla al público, porque sus contraseñas están en este README.

### Imágenes subidas

Las imágenes de las publicaciones se guardan en la carpeta `uploads/` del servidor y la API las
sirve en `/uploads/`. Si el servidor se recrea en cada despliegue (como pasa en muchos
proveedores), esa carpeta se pierde: hay que montarle un disco o volumen persistente.

### Comprobar que funciona

- `GET /api/v1/salud` responde `{"datos":{"estado":"ok"}}`.
- La documentación está en `/api/docs`.
- Con una base de datos remota hay que usar SSL; ver la nota del final.

## Nota sobre la conexión con MySQL

La API añade `allowPublicKeyRetrieval=true` a la conexión, porque MySQL 8.4 lo necesita tras
arrancar. Vale para un MySQL local. Con una base de datos remota habría que usar SSL en su lugar.
