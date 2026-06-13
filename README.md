# Proyecto Borasi

Plataforma de reputación laboral verificable. Backend NestJS + PostgreSQL, frontend Next.js 14.

## Mapa de puertos (sin colisiones)

| Servicio          | Puerto host (docker-compose) | Puerto local (sin docker) |
|--------------------|------------------------------|----------------------------|
| PostgreSQL         | 5433 -> 5432 (container)     | 5433 (via docker) o 5432 (postgres propio) |
| Backend (NestJS)   | 3002 -> 3000 (container)     | 3000 |
| Frontend (Next.js) | 3003 -> 3001 (container)     | 3001 |

Se eligieron 3002/3003/5433 a propósito para no chocar con los puertos típicos
(3000/3001/5432) que muchos devs ya tienen ocupados en su PC con otros proyectos.

---

## Opción A — Todo con Docker (recomendado)

```bash
docker compose up --build
```

- Frontend: http://localhost:3003
- Backend:  http://localhost:3002
- Postgres: localhost:5433 (usuario `postgres`, password `postgres`, db `borasi`)

El esquema (`database/schema.sql` y `database/migration_v4_hiring.sql`) se carga
automáticamente la **primera vez** que se crea el volumen `pgdata`. Si ya
levantaste el proyecto antes y cambiaste el SQL, hay que borrar el volumen:

```bash
docker compose down -v
docker compose up --build
```

### Fix aplicado
`backend/api/Dockerfile` no compilaba: `bcrypt` necesita `python3 make g++`
para compilar su binario nativo y la imagen `node:20-alpine` no los trae.
Se agregó `RUN apk add --no-cache python3 make g++` en ambas etapas.

---

## Opción B — Desarrollo local (sin Docker para back/front)

Levantar solo la base de datos con Docker:

```bash
docker compose up -d db
```

(Postgres queda en `localhost:5433`)

### Backend

```bash
cd backend/api
npm install
npm run start:dev
```

Corre en `http://localhost:3000` (usa el `.env` ya incluido).

### Frontend

```bash
cd frontend
npm install
npm run dev
```

Corre en `http://localhost:3001` (se fijó `-p 3001` en `package.json` para
no chocar con el backend, que usa el 3000).

---

## Subir a GitHub

El repo no tenía `.gitignore`, así que `node_modules`, `dist`, `.next` y los
`.env` con secretos iban a terminar commiteados. Ya se agregó `.gitignore`.

```bash
git init
git add .
git commit -m "Borasi: setup inicial"
git branch -M main
git remote add origin <URL_DE_TU_REPO>
git push -u origin main
```

Los `.env` reales quedan fuera del repo (gitignore). Subí solo los
`.env.example`.

---

## Deploy en Railway

Es un monorepo: hay que crear **3 servicios** dentro del mismo proyecto
Railway (Postgres + backend + frontend).

### 1. Postgres
Agregar el plugin "Database -> PostgreSQL" de Railway.
Después conectarte (Railway CLI o cliente psql con `DATABASE_URL` que da el
plugin) y correr a mano:

```bash
psql "$DATABASE_URL" -f database/schema.sql
psql "$DATABASE_URL" -f database/migration_v4_hiring.sql
```

(El `docker-entrypoint-initdb.d` del compose solo aplica en local; Railway no
lo ejecuta).

### 2. Backend
- New Service -> Deploy from repo -> **Root Directory:** `backend/api`
- Railway detecta el `Dockerfile` automáticamente.
- Variables (usando referencias al servicio de Postgres):
  ```
  DB_HOST=${{Postgres.PGHOST}}
  DB_PORT=${{Postgres.PGPORT}}
  DB_USERNAME=${{Postgres.PGUSER}}
  DB_PASSWORD=${{Postgres.PGPASSWORD}}
  DB_NAME=${{Postgres.PGDATABASE}}
  DB_SSL=true
  JWT_SECRET=<generar uno largo>
  JWT_REFRESH_SECRET=<generar otro distinto>
  FRONTEND_URL=https://<dominio-publico-del-frontend>.up.railway.app
  ANTHROPIC_API_KEY=<opcional>
  ```
  `PORT` NO hace falta seteario: Railway lo inyecta solo y `main.ts` ya lo lee
  con `process.env.PORT`.

### 3. Frontend
- New Service -> Deploy from repo -> **Root Directory:** `frontend`
- Variables (build-time, Railway las pasa al build del Dockerfile):
  ```
  NEXT_PUBLIC_API_URL=https://<dominio-publico-del-backend>.up.railway.app
  NEXT_PUBLIC_APP_URL=https://<dominio-publico-del-frontend>.up.railway.app
  ```
  Importante: `NEXT_PUBLIC_*` se "hornean" en el bundle al hacer `next build`,
  tienen que estar definidas ANTES del primer build (o forzar un
  redeploy/rebuild después de setearlas).

- El `Dockerfile` del frontend fija `ENV PORT=3001`, pero Railway sobreescribe
  esa variable en runtime con su propio `$PORT`, así que no genera conflicto.

### Orden recomendado de deploy
1. Postgres (cargar schema)
2. Backend (obtiene su dominio público)
3. Frontend (usa el dominio del backend como `NEXT_PUBLIC_API_URL`)
4. Volver al Backend y setear `FRONTEND_URL` con el dominio real del frontend
   (CORS), y redeploy.

---

## Otros fixes aplicados
- `frontend/.env.local`: faltaba `NEXT_PUBLIC_APP_URL`.
- `backend/api/.env`: `DB_PORT` apuntaba a 5432 (postgres local) pero el
  docker-compose expone la db en 5433 -> corregido.
- Se quitó `CORS_ORIGIN` de `docker-compose.yml` y `.env`: era una variable
  muerta, `main.ts` solo usa `FRONTEND_URL` para CORS.
