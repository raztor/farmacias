# Guía de inicio local

Esta guía describe cómo dejar el monorepo funcionando para desarrollo y pruebas locales: requisitos, servicios, base de datos, variables de entorno, cuentas de prueba y diagnóstico de los problemas más comunes.

Para entender la arquitectura y las reglas del repositorio, lee también:

- [Arquitectura](ARCHITECTURE.md)
- [Reglas del repositorio](REPO_RULES.md)
- [Guía de contribución](../CONTRIBUTING.md)
- [Pruebas E2E](validation/e2e.md)

## Requisitos

- **Node.js 26** (ver `.nvmrc`). Comprueba con `node -v`.
- **pnpm 12.16.x** (`packageManager` del `package.json`): `npm i -g pnpm@12.16.1`.
- **Docker Desktop** con Docker Compose.
- Opcional para mobile: Expo Go o un development build; Xcode o Android Studio solo si compilas nativo.
- Opcional para E2E: navegadores de Playwright (`pnpm --filter @repo/e2e exec playwright install ...`).

> En Windows usa PowerShell. Los ejemplos con variables de entorno incluyen la variante de PowerShell cuando difiere de Bash.

## Primer inicio desde cero

Ejecuta los pasos en este orden. El orden importa: el cliente de Prisma debe existir antes de arrancar el server, el worker o el seed.

### 1. Instalar dependencias

```bash
pnpm install
```

Esto instala los workspaces y activa los hooks de Git (husky).

### 2. Crear los archivos `.env`

```bash
pnpm run setup
```

Usa `pnpm run setup`, no `pnpm setup`: `pnpm setup` a secas es un comando propio de pnpm para configurar su instalación global.

El script copia cada `.env.example` a `.env` sin sobrescribir archivos existentes y reemplaza los valores `change-me` por secretos aleatorios. Crea, entre otros:

- `.env` (raíz): variables de `docker-compose.yml`.
- `apps/server/.env`: API y contraseñas del seed.
- `apps/worker/.env`: Redis, base de datos y SMTP.
- `apps/admin/.env`: URL interna de la API.
- `apps/mobile/.env`: URL pública de la API.
- `packages/db/.env`: `DATABASE_URL` para los comandos de Prisma.

Nunca hagas commit de los `.env`.

### 3. Levantar PostgreSQL, Redis y Mailpit

```bash
pnpm dev:services
```

Verifica que los tres contenedores estén sanos:

```bash
docker compose ps
```

Si es la primera vez, Docker descargará las imágenes. Los datos quedan en volúmenes y sobreviven a `pnpm dev:services:down`.

### 4. Generar el cliente de Prisma

```bash
pnpm db:generate
```

El cliente se genera en `packages/db/src/generated/prisma`, una carpeta ignorada por Git. **No viene en el repositorio y no se genera automáticamente con `pnpm install`**. Sin ella, el server, el worker y `pnpm db:seed` fallan con `ERR_MODULE_NOT_FOUND`.

Vuelve a ejecutar este comando después de un clon nuevo, de `pnpm clean` o de cambiar `packages/db/prisma/schema.prisma`.

### 5. Aplicar migraciones

```bash
pnpm db:migrate
```

En desarrollo usa `prisma migrate dev`: aplica las migraciones pendientes y, si cambió el schema, crea una migración nueva. Para aplicar migraciones ya existentes sin crear nuevas (por ejemplo, una base limpia en CI) usa `pnpm db:deploy`.

### 6. Cargar los datos de demo

```bash
pnpm db:seed
```

El seed es idempotente. Crea:

- 5 cuentas preinscritas (residentes, operador y admin).
- 200 productos sintéticos con su inventario.
- 8 pedidos de demo en distintos estados.

Se puede volver a ejecutar sin duplicar datos. No cambia contraseñas de cuentas existentes ni sobrescribe productos editados desde el admin.

### 7. Arrancar todas las apps

```bash
pnpm dev
```

Turborepo levanta:

- API (`@repo/server`) en `http://localhost:4000`.
- Worker (`@repo/worker`) con health en `http://localhost:4100/health`.
- Admin (`@repo/admin`) en `http://localhost:3001`.
- App de vecinos (`@repo/mobile`, Expo) en `http://localhost:8081`.
- Storybook (`@repo/storybook`) en `http://localhost:6006`.

Espera a ver en los logs `Server ready` de la API antes de probar el login. La tarea `dev` de Turborepo depende de `db:generate`, así que normalmente el cliente de Prisma se genera solo al arrancar; si el server ya había fallado antes, detén `pnpm dev` y vuelve a levantarlo.

> **Windows:** si `@repo/server` o `@repo/worker` quedan sin logs y la API no escucha en `:4000`, es el problema conocido de Turbo con `tsx watch` y `stdin` en modo stream. Usa `pnpm exec turbo run dev --ui=tui` o levanta server y worker en terminales separadas; ver [Windows: la API no arranca](#windows-la-api-no-arranca-con-pnpm-dev).

## Arranque diario

Con las dependencias ya instaladas y los servicios levantados:

```bash
pnpm dev:services
pnpm dev
```

Si cambió el schema de Prisma o alguna migración:

```bash
pnpm db:generate
pnpm db:migrate
```

Si cambió `package.json`, el catálogo de dependencias o `pnpm-lock.yaml`:

```bash
pnpm install
pnpm db:generate
```

## Servicios, puertos y URLs

| Servicio          | URL / puerto                       | Notas                                                                  |
| ----------------- | ---------------------------------- | ---------------------------------------------------------------------- |
| PostgreSQL        | `localhost:5432`                   | Usuario, contraseña y base `app` por defecto.                          |
| Redis             | `localhost:6379`                   | Base `0` en desarrollo; E2E usa la base `1`.                           |
| Mailpit (SMTP)    | `localhost:1025`                   | Recibe los correos de desarrollo.                                      |
| Mailpit (bandeja) | `http://localhost:8025`            | Interfaz web para ver los correos.                                     |
| API               | `http://localhost:4000`            | Health: `/health`. Readiness (PostgreSQL + Redis): `/ready`.           |
| Worker            | `http://localhost:4100/health`     | Health del proceso worker.                                             |
| Admin             | `http://localhost:3001`            | Backoffice para `operator` y `admin`.                                  |
| App de vecinos    | `http://localhost:8081`            | Expo / Metro. La versión web se abre con `w` o con `expo start --web`. |
| Storybook         | `http://localhost:6006`            | Catálogo de componentes de `@repo/ui`.                                 |
| Prisma Studio     | `http://localhost:5555` (habitual) | Se abre con `pnpm db:studio`.                                          |

Los puertos de Docker se publican solo en `127.0.0.1`. La API escucha en `0.0.0.0:4000`, por lo que es accesible desde el emulador Android o desde un dispositivo en la red local usando la IP del computador.

## Variables de entorno

| Archivo            | Para qué sirve                                                              |
| ------------------ | --------------------------------------------------------------------------- |
| `.env`             | Variables de `docker-compose.yml`: `POSTGRES_*`, `REDIS_PORT`, `MAILPIT_*`. |
| `apps/server/.env` | API, Better Auth, base de datos, Redis y contraseñas del seed.              |
| `apps/worker/.env` | Redis, base de datos, SMTP y health del worker.                             |
| `apps/admin/.env`  | `API_INTERNAL_URL` (rewrites de Next.js) y URL de la app de vecinos.        |
| `apps/mobile/.env` | `EXPO_PUBLIC_API_URL` y DSN opcional de Sentry.                             |
| `packages/db/.env` | `DATABASE_URL` que usan los comandos de Prisma.                             |
| `docker/.env`      | Solo para el stack de producción (`docker-compose.prod.yml`).               |

Valores locales habituales:

```dotenv
DATABASE_URL=postgresql://app:app@localhost:5432/app
REDIS_URL=redis://localhost:6379
BETTER_AUTH_URL=http://localhost:4000
TRUSTED_ORIGINS=http://localhost:8081,http://localhost:3001,bnp://
API_INTERNAL_URL=http://localhost:4000
EXPO_PUBLIC_API_URL=http://localhost:4000
```

Las credenciales de PostgreSQL de la raíz (`POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB`) deben coincidir con `DATABASE_URL`.

Si abres las apps con `127.0.0.1`, con la IP LAN del computador o con otro puerto, agrega ese origen exacto a `TRUSTED_ORIGINS` y reinicia la API. Para mobile, actualiza también `EXPO_PUBLIC_API_URL`; Expo incrusta esa variable en el bundle, así que hay que reiniciar Metro (idealmente con `-c` para limpiar la caché).

### Direcciones según el cliente

| Cliente                   | `EXPO_PUBLIC_API_URL`                        |
| ------------------------- | -------------------------------------------- |
| Web de Expo en desarrollo | `http://localhost:4000`                      |
| Simulador iOS             | `http://localhost:4000`                      |
| Emulador Android          | `http://10.0.2.2:4000`                       |
| Dispositivo físico        | `http://<IP-LAN-del-computador>:4000`        |
| Web de producción (Caddy) | Vacía, para usar el mismo origen y su proxy. |

En desarrollo, la web de Expo **no** hace proxy de `/api/auth` ni `/trpc`: necesita `EXPO_PUBLIC_API_URL` apuntando a la API. El proxy del mismo origen solo existe en el build de producción con Caddy.

## Cuentas de prueba

El seed crea estas cuentas, todas con dominio `@demo.farmacia.cl`:

| Correo                        | Rol        | Contraseña (variable)    | Valor de ejemplo     |
| ----------------------------- | ---------- | ------------------------ | -------------------- |
| `residente1@demo.farmacia.cl` | `resident` | `SEED_RESIDENT_PASSWORD` | `Vecino-Demo-2026`   |
| `residente2@demo.farmacia.cl` | `resident` | `SEED_RESIDENT_PASSWORD` | `Vecino-Demo-2026`   |
| `residente3@demo.farmacia.cl` | `resident` | `SEED_RESIDENT_PASSWORD` | `Vecino-Demo-2026`   |
| `operador@demo.farmacia.cl`   | `operator` | `SEED_OPERATOR_PASSWORD` | `Operador-Demo-2026` |
| `admin@demo.farmacia.cl`      | `admin`    | `SEED_ADMIN_PASSWORD`    | `Admin-Demo-2026`    |

Las contraseñas reales están en `apps/server/.env`. Si las cambias antes del primer seed, se usan esos valores. El seed no actualiza la contraseña de una cuenta que ya existe; para cambiarla hay que resetear la base o modificarla desde el flujo correspondiente.

No hay registro público: las cuentas se crean únicamente con el seed o con el plugin de administración.

## Arrancar solo una parte

| Qué quieres levantar | Comando                                                 |
| -------------------- | ------------------------------------------------------- |
| API                  | `pnpm --filter @repo/server dev`                        |
| Worker               | `pnpm --filter @repo/worker dev`                        |
| Admin                | `pnpm --filter @repo/admin dev`                         |
| App de vecinos       | `pnpm --filter @repo/mobile dev` (luego `w`, `a` o `i`) |
| Web de la app        | `pnpm --filter @repo/mobile exec expo start --web`      |
| Storybook            | `pnpm --filter @repo/storybook dev`                     |
| Prisma Studio        | `pnpm db:studio`                                        |
| Todo                 | `pnpm dev`                                              |

Recuerda que el admin y la app de vecinos necesitan la API y la base de datos levantadas para iniciar sesión.

## Pruebas

### Unitarias y de calidad

```bash
pnpm test
pnpm check
```

Para un solo workspace:

```bash
pnpm turbo run lint typecheck test --filter=@repo/<nombre>
```

### Integración con PostgreSQL real

Requiere `TEST_DATABASE_URL`. Las pruebas crean una base aislada por ejecución, aplican las migraciones reales y la eliminan al terminar; no tocan la base de desarrollo.

```bash
# Bash
TEST_DATABASE_URL=postgresql://app:app@localhost:5432/app pnpm test:integration

# PowerShell
$env:TEST_DATABASE_URL="postgresql://app:app@localhost:5432/app"; pnpm test:integration
```

### E2E con Playwright

```bash
pnpm --filter @repo/e2e exec playwright install chromium firefox webkit
pnpm --filter @repo/e2e e2e:full
```

`e2e:full` levanta el stack completo, usa la base dedicada `farmacias_e2e` y los puertos `4000`, `3001`, `8081` y `4100`. **Detén `pnpm dev` antes de ejecutarlo** o usa los puertos alternativos `E2E_API_PORT`, `E2E_ADMIN_PORT`, `E2E_WEB_PORT` y `E2E_WORKER_HEALTH_PORT`.

Otros modos:

```bash
pnpm --filter @repo/e2e e2e:stack   # solo levanta el stack; Ctrl+C para detenerlo
pnpm --filter @repo/e2e test:e2e    # corre la suite contra un stack ya levantado
```

Los logs del stack quedan en `apps/e2e/.cache/stack-logs/`. Más detalle en [validation/e2e.md](validation/e2e.md).

## Diagnóstico rápido

### `ERR_PNPM_RECURSIVE_RUN_FIRST_FAIL` o `ERR_MODULE_NOT_FOUND`

pnpm solo envuelve el fallo real: lee el error que aparece **antes** de esa línea. Si menciona:

```text
packages/db/src/generated/prisma/client
```

falta el cliente de Prisma. Solución:

```bash
pnpm db:generate
pnpm db:seed
```

Si el server ya estaba corriendo, reinicia `pnpm dev`. Si Turbo responde `cache hit` pero la carpeta sigue sin existir, fuerza la generación:

```bash
pnpm turbo run db:generate --force
```

### Windows: la API no arranca con `pnpm dev`

Turbo en modo `stream` deja el `stdin` abierto y `tsx watch` se queda esperando sin ejecutar el server ni el worker ([vercel/turborepo#7834](https://github.com/vercel/turborepo/issues/7834)). Los procesos existen, pero no escuchan en `:4000`/`:4100` y la app muestra `ERR_CONNECTION_REFUSED`.

Opciones sin tocar archivos:

- `pnpm exec turbo run dev --ui=tui` (TUI con PTY).
- Levantar `@repo/server` y `@repo/worker` en terminales separadas y el resto con `pnpm dev`.

No uses `pnpm dev -- --ui=tui`: el `--` hace que pnpm pase `--ui=tui` a los scripts hijos (Next, Expo, Storybook) en vez de a Turbo, y esos comandos fallan con `unknown option '--ui=tui'`.

Opciones permanentes (requieren cambio): cambiar `ui` a `tui` en `turbo.json` o agregar `< NUL` a los scripts `dev` de server y worker en Windows.

### Login: «No pudimos conectarnos con el servidor...»

Ese mensaje significa que el cliente no pudo llegar a la API, no que la contraseña sea incorrecta. Revisa:

1. Que la API esté arriba: `http://localhost:4000/health` debe responder `200`.
2. Que el puerto `4000` esté escuchando y que `pnpm dev` no muestre un error del server.
3. Que `TRUSTED_ORIGINS` incluya el origen desde el que abres el admin o la web.
4. Que `EXPO_PUBLIC_API_URL` sea correcto para tu cliente (`localhost`, `10.0.2.2` o IP LAN) y reinicia Expo.
5. Que el admin tenga `API_INTERNAL_URL=http://localhost:4000` en `apps/admin/.env`.

Si el server murió al arrancar por el cliente de Prisma faltante, `pnpm db:generate` y reiniciar `pnpm dev` lo resuelve.

### Puerto ocupado

En Windows:

```powershell
Get-NetTCPConnection -State Listen -LocalPort 3001,4000,4100,6006,8081
Get-Process -Id <PID>
Stop-Process -Id <PID>
```

En macOS/Linux:

```bash
lsof -i :4000
```

Detén el proceso que ocupa el puerto o cambia el puerto correspondiente. El puerto del admin está fijo en `3001` en su script; para E2E puedes usar las variables `E2E_*`.

### Docker o base de datos

```bash
docker compose ps
docker compose logs -f postgres
```

Si cambiaste las credenciales de PostgreSQL o el volumen quedó con datos de una configuración anterior, reinicia sin volúmenes:

```bash
pnpm dev:services:down
docker compose down -v
pnpm dev:services
pnpm db:migrate
pnpm db:seed
```

`down -v` **borra** la base de datos y Redis locales.

### El seed falla a medias (`DemoOrdersIncompleteError`)

Si una ejecución anterior dejó pedidos incompletos o líneas en el carrito de una cuenta de demo, el seed termina con error en vez de omitirlos en silencio. Reinicia la base de desarrollo y vuelve a ejecutarlo:

```bash
pnpm --filter @repo/db db:reset
pnpm db:seed
```

`db:reset` es destructivo: elimina los datos locales y vuelve a aplicar las migraciones. Prisma pedirá confirmación; si lo necesitas sin interacción, usa `pnpm --filter @repo/db exec prisma migrate reset --force`.

### Cambios de schema o cliente Prisma desactualizado

```bash
pnpm db:generate
pnpm db:migrate
```

Luego reinicia el server y el worker.

### Caché de Expo

```bash
pnpm --filter @repo/mobile exec expo start -c
```

### Versiones de Node o pnpm incorrectas

```bash
node -v   # debe ser 26.x
pnpm -v   # debe ser 12.16.x
```

Usa `.nvmrc` con nvm si corresponde.

## Reset y limpieza

- Detén las apps con `Ctrl+C` en la terminal de `pnpm dev`.
- `pnpm dev:services:down` detiene PostgreSQL, Redis y Mailpit **conservando** los volúmenes.
- `docker compose down -v` detiene los servicios y **borra** los datos locales.
- `pnpm --filter @repo/db db:reset` reinicia el schema de la base de desarrollo y aplica las migraciones.
- `pnpm clean` borra builds, cachés, `node_modules` y el cliente generado de Prisma. Después hay que ejecutar `pnpm install` y `pnpm db:generate` otra vez.

> En Windows, si `pnpm clean` falla porque `rm` no está disponible en PowerShell, elimina manualmente `node_modules`, `.turbo` y `packages/db/src/generated`.

## Secuencia recomendada (resumen)

Primera vez:

```bash
pnpm install
pnpm run setup
pnpm dev:services
pnpm db:generate
pnpm db:migrate
pnpm db:seed
pnpm dev
```

Día a día:

```bash
pnpm dev:services
pnpm dev
```

Antes de abrir un PR:

```bash
pnpm check
```
