# Taller Mecánico — API REST Backend

## Nombre del proyecto y qué problema resuelve

**Taller Mecánico — API REST Backend** es el servicio backend encargado de centralizar y controlar la operación de un taller mecánico (gestión de usuarios, mecánicos, vehículos y órdenes de servicio). Resuelve el desorden y los errores operativos al hacer cumplir reglas de negocio como transiciones válidas de estado en órdenes de servicio, control de propiedad sobre las órdenes asignadas, permisos por rol, prevención de condiciones de carrera mediante transacciones y respuestas de error estandarizadas.

## Integrantes

| Usuario de GitHub | Correo Institucional |
| :--- | :--- |
| **AlejandroCebM** | `alejandroceballos@estudiante.uniajc.edu.co` |
| **Edward Fernandez** | `ejosephfernanez@estudiante.uniajc.edu.co` |


## URL Publica
- GitHub: https://github.com/Backend-Programacion-5-UNIAJC/Taller_Mecanico_Backend.git
- **Swagger UI:** disponible en [docs/swagger](docs/swagger/pagina.png) con los esquemas, respuestas y autenticación Bearer (candado) en las rutas protegidas.
- **Catálogo de errores:** consulta [docs/codigos-de-error.md](docs/codigos-de-error.md) para revisar la estructura uniforme `{ "error": { "code", "message", "details" } }` y todos los códigos HTTP y de dominio. 

## Tecnologías principales:
- TypeScript (modo estricto) y Node.js / Express
- PostgreSQL y Prisma ORM (migraciones e índices/restricciones únicas)
- Zod para validación de `body`, `params` y `query`
- Autenticación JWT, hashing de contraseñas, Helmet, CORS y limitación de peticiones (*rate limiting*)
- Jest y Supertest para pruebas unitarias y de integración
- Swagger UI en `/api-docs` y Docker / Docker Compose

## Cómo probar el proyecto
 
### Primera vez (solo una vez)
 
```bash
git clone https://github.com/Backend-Programacion-5-UNIAJC/Taller_Mecanico_Backend.git
cd Taller_Mecanico_Backend/backend
npm install
cp .env.example .env
```
 
Edita `backend/.env` con tus datos (ver la tabla de variables más abajo). Luego levanta la base de datos y prepárala:
 
```bash
docker compose up -d
npx prisma migrate deploy
npm run seed
```
 
### Cada vez que quieras probar
 
Se necesitan **tres pasos**. Los dos últimos dejan una terminal ocupada, así que usa una terminal para cada uno.
 
**1. Base de datos** (desde `backend/`)
 
```bash
docker compose up -d
```
 
**2. Backend** (terminal 1, desde `backend/`)
 
```bash
npm run dev
```
 
Cuando funcione verás `Servidor corriendo en http://localhost:3000`. También puedes comprobarlo en `http://localhost:3000/health`, que debe responder `{"status":"ok"}`.
 
**3. Frontend** (terminal 2, desde la carpeta principal que contiene `backend/` y `frontend/`)
 
```bash
npx serve frontend -l 5500
```
 
La primera vez pregunta si puede instalar `serve`: responde `y`.
 
### Abrir y usar
 
1. Abre `http://localhost:5500` en el navegador.
2. Inicia sesión con un usuario de prueba (ver la sección "Usuarios de prueba"). Para probar crear, editar y eliminar, usa `admin@taller.com` / `Clave123*`.
3. Documentación de la API: `http://localhost:3000/api-docs`.
 
### Apagar todo
 
- Detén el backend y el frontend con `Ctrl + C` en cada terminal.
- Apaga la base de datos con `docker compose down` (desde `backend/`).

## Tabla de variables de entorno

| Variable | Obligatoria | Descripción | Ejemplo |
| :--- | :--- | :--- | :--- |
| `PORT` | No (por defecto `3000`) | Puerto HTTP donde escucha la API | `3000` |
| `NODE_ENV` | Sí | Entorno de ejecución (`development`, `test`, `production`) | `development` |
| `DATABASE_URL` | Sí | Cadena de conexión a PostgreSQL para la aplicación | `postgresql://usuario:clave@localhost:5432/taller_db?schema=public` |
| `DATABASE_URL_TEST` | Sí (para pruebas) | Cadena de conexión a la base de datos independiente de pruebas | `postgresql://usuario:clave@localhost:5432/taller_db_test?schema=public` |
| `JWT_SECRET` | Sí | Clave secreta para firmar y verificar tokens JWT | `clave-jwt-segura` |
| `CORS_ORIGIN` | Sí | Origen o lista de orígenes permitidos para el frontend | `http://localhost:5173` |
| `POSTGRES_USER` | Sí (en Docker) | Usuario de PostgreSQL leído desde `.env` | `taller_mecanico` |
| `POSTGRES_PASSWORD` | Sí (en Docker) | Contraseña de PostgreSQL obligatoria en `.env` | `clave_segura_env` |
| `POSTGRES_DB` | Sí (en Docker) | Nombre de la base de datos en PostgreSQL | `tallermeca123DB` |

## Usuarios de prueba, uno por cada rol

* **Rol `ADMIN`:** `admin@taller.com` / `Clave123*`
* **Rol `MECHANIC`:** `mario.user@taller.com` / `Clave123*`
* **Rol `CLIENT`:** `cliente@taller.com` / `Clave123*`

## Cómo ejecutar las pruebas

Asegúrate de tener configurada `DATABASE_URL_TEST` apuntando a una base de datos distinta a la de desarrollo (por ejemplo, terminada en `_test`):

```bash
npm test
```
## Tabla de rutas: método, ruta y quién puede usarla

| Método | Ruta | Quién puede usarla |
| :--- | :--- | :--- |
| `GET` | `/health` | Público |
| `GET` | `/api-docs` | Público |
| `POST` | `/auth/register` | Público (asigna rol por defecto, sin permitir elegir rol) |
| `POST` | `/auth/login` | Público (con límite de intentos) |
| `GET` | `/auth/me` | Usuario autenticado (`ADMIN`, `MECHANIC`, `CLIENT`) |
| `GET` | `/vehicles` | Usuario autenticado (`ADMIN`, `MECHANIC`, `CLIENT`) |
| `GET` | `/vehicles/:id` | Usuario autenticado (`ADMIN`, `MECHANIC`, `CLIENT`) |
| `POST` | `/vehicles` | Autenticado (`ADMIN`, `MECHANIC`) |
| `PUT` | `/vehicles/:id` | Autenticado (`ADMIN`, `MECHANIC`) |
| `DELETE` | `/vehicles/:id` | Autenticado (`ADMIN`) |
| `GET` | `/mechanics` | Autenticado (`ADMIN`, `MECHANIC`) |
| `GET` | `/serviceOrders` | Autenticado (`ADMIN`, `MECHANIC`) |
| `GET` | `/serviceOrders/mios` | Autenticado (`MECHANIC` — órdenes asignadas al usuario) |
| `GET` | `/serviceOrders/:id` | Autenticado (`ADMIN`, `MECHANIC`, o dueño/autorizado según regla) |
| `POST` | `/serviceOrders` | Autenticado (`ADMIN`, `MECHANIC`) |
| `PUT` | `/serviceOrders/:id` | Autenticado (`ADMIN` o `MECHANIC` asignado a la orden) |
| `DELETE` | `/serviceOrders/:id` | Autenticado (`ADMIN` o `MECHANIC` asignado a la orden) |

## La regla del negocio, en dos o tres líneas

Las órdenes de servicio (`ServiceOrder`) validan transiciones de estado permitidas, bloquean modificaciones sobre órdenes ya cerradas y restringen la gestión a su mecánico asignado o administrador. Todo cambio de estado o actualización se ejecuta dentro de una transacción para evitar inconsistencias o choques concurrentes.

## Estructura de carpetas

```text
.
├── .github/
│   └── workflows/
│       └── ci.yml
├── backend/
│   ├── prisma/
│   │   ├── migrations/
│   │   ├── schema.prisma
│   │   └── seed.ts
│   ├── src/
│   │   ├── controller/
│   │   ├── data/
│   │   ├── docs/
│   │   ├── errors/
│   │   ├── lib/
│   │   ├── middlewares/
│   │   ├── models/
│   │   ├── repositories/
│   │   ├── routes/
│   │   ├── schemas/
│   │   ├── services/
│   │   ├── app.ts
│   │   └── index.ts
│   ├── tests/
│   │   ├── integration/
│   │   ├── unit/
│   │   ├── global-setup.ts
│   │   ├── helpers.ts
│   │   ├── setup-env.ts
│   │   └── tsconfig.json
│   ├── .env.example
│   ├── Dockerfile
│   ├── docker-compose.yml
│   ├── jest.config.js
│   ├── package.json
│   └── tsconfig.json
├── docs/
│   ├── Evidencias/
│   ├── postman/
│   ├── swagger/
│   └── codigos-de-error.md
├── frontend/
│   └── index.html
├── .gitignore
└── README.md
```
