# shopify-bff-starter

Fastify + Clean Architecture BFF starter para integraciones con la **Shopify Storefront/Admin API**. Pensado para arrancar un nuevo proyecto en minutos: solo trae la infraestructura base y los clientes Shopify cableados — los modules de dominio los agregas tú.

## Stack

- **Runtime**: Node.js ≥ 22.11 (LTS)
- **Framework**: Fastify 5 (ESM, TypeScript estricto)
- **DI**: Awilix + `@fastify/awilix`
- **Validación**: Zod 4 vía `fastify-type-provider-zod` (request, response y OpenAPI auto-generado)
- **Docs**: `@fastify/swagger` + `swagger-ui` (`/docs`) — schemas Zod se convierten automáticamente
- **Cache**: arquitectura adapter — `MemoryCacheAdapter` por default, `RedisCacheAdapter` cuando `REDIS_URL` está seteado. Redis es 100% opcional
- **Salud**: `@fastify/under-pressure` (event loop / RSS / heap thresholds)
- **Shopify**: `@shopify/storefront-api-client` + `@shopify/admin-api-client`
- **Tests**: Vitest

## Quickstart

### Opción A — CLI interactivo (recomendado)

```bash
npm create shopify-bff my-bff
# o desde el repo create-shopify-bff localmente:
node /path/to/create-shopify-bff/bin/create-shopify-bff.mjs my-bff
```

El CLI prompta por:
- Módulos a incluir (products, cart, auth, account, blog, etc.)
- Extensiones (Drizzle, Email, Sentry, Husky)
- Package manager
Después clona este repo, aplica los templates seleccionados, patchea `app.ts` / cradle / DI / health checks, y corre install.

Selecciones cuyo template aún es stub se anotan en `STUBBED.md` con la guía para implementarlas siguiendo el patrón de `health/` o `products/`.

### Opción B — clone manual

```bash
git clone <this-repo> my-shopify-bff
cd my-shopify-bff
bash scripts/bootstrap.sh
# rellena .env con SHOPIFY_STORE_DOMAIN y SHOPIFY_ACCESS_TOKEN
npm run dev
# abre http://localhost:3000/docs
```

`bootstrap.sh` valida la versión de Node, copia `.env.example → .env`, instala deps y corre el typecheck.

## Variables de entorno

| Var | Requerida | Default | Descripción |
|---|---|---|---|
| `NODE_ENV` | no | `development` | `development` \| `production` \| `test` |
| `PORT` | no | `3000` | Puerto del server |
| `HOST` | no | `0.0.0.0` | Bind host |
| `LOG_LEVEL` | no | `info` | `debug` \| `info` \| `warn` \| `error` |
| `CORS_ORIGIN` | no | `*` | Origen único o lista separada por comas |
| `REDIS_URL` | no | — | Si está seteado, activa cache + rate-limit en Redis |
| `SHOPIFY_STORE_DOMAIN` | **sí** | — | `your-store.myshopify.com` |
| `SHOPIFY_ACCESS_TOKEN` | **sí** | — | Token único; alimenta tanto Storefront como Admin client |
| `SHOPIFY_API_VERSION` | no | `2025-10` | Versión de Shopify API |
| `SHOPIFY_MAX_RETRIES` | no | `3` | Reintentos por request (0–3) |
| `TRUSTED_PROXIES` | no | `loopback` | Pasa a `fastify({ trustProxy })` |
| `API_KEY` | no | — | Reserva para esquemas de auth custom |

## Layout

```
src/
├── server.ts                    # entry: signals + listen
├── app.ts                       # buildApp: plugins, DI, error handler, routes
├── config/                      # env, logger, app, shopify
├── container/cradle.ts          # tipos del Awilix Cradle
├── infrastructure/
│   ├── di/                      # core / infra / application containers
│   ├── plugins/                 # cors, helmet, rate-limit, redis, sensible, swagger, under-pressure
│   └── shopify/                 # admin.client, storefront.client, error mapper
├── shared/
│   ├── errors/                  # AppError + ErrorCode + global handler
│   ├── cache/                   # CacheService + adapters/{memory,redis}.adapter.ts
│   ├── hooks/                   # require-auth (Bearer extractor)
│   ├── http/                    # buyer-ip, response helpers
│   ├── openapi/                 # OpenAPI helper
│   ├── rate-limit/              # rate-limit utils
│   ├── schemas/                 # common.schema.ts
│   ├── utils/                   # pagination, safe-json
│   └── validation/              # common.ts
└── modules/
    └── health/                  # módulo ejemplo (humo de prueba)
        ├── application/use-cases/get-health.usecase.ts
        └── presentation/{health.routes,health.controller,schemas/health.schema}.ts
```

## Cómo agregar un module nuevo

Sigue el patrón de `src/modules/health/`:

1. Crea la estructura:
   ```
   src/modules/<name>/
   ├── application/use-cases/   # lógica de negocio (1 use case por archivo)
   ├── infrastructure/          # clientes externos (Shopify, terceros)
   └── presentation/            # routes, controller, schemas
   ```
2. Si el module habla con Shopify, crea un cliente que recibe `StorefrontClient` o `AdminClient` por constructor (ver `src/infrastructure/shopify/`).
3. Registra el cliente y el/los use case(s) en `src/infrastructure/di/application.container.ts` con `asClass(...).singleton()`.
4. Declara los tipos del cradle en `src/container/cradle.ts`.
5. Importa y registra las routes en `src/app.ts`:
   ```ts
   import { fooRoutes } from '#modules/foo/presentation/foo.routes.js';
   await app.register(fooRoutes, { prefix: '/api' });
   ```

## Clientes Shopify

```ts
// Inyectados vía Awilix — ya disponibles en fastify.diContainer.cradle
import type { StorefrontClient } from '#infrastructure/shopify/storefront.client.js';
import type { AdminClient } from '#infrastructure/shopify/admin.client.js';

const data = await storefrontClient.request<{ shop: { name: string } }>(
  `query { shop { name } }`,
  { variables: {}, buyerIp: req.ip },
);
```

Ambos clientes:
- Validan token al instanciar y lanzan `AppError(INTERNAL_ERROR, 500)` si falta.
- Mapean `graphQLErrors` a `AppError(SHOPIFY_ERROR, 502 | 429)` vía `ShopifyErrorMapper`.
- Aceptan `apiVersion` y `retries` por request.
- `StorefrontClient` reenvía `Shopify-Storefront-Buyer-IP` cuando se pasa `buyerIp`.

Ambos clientes se alimentan del mismo `SHOPIFY_ACCESS_TOKEN`. `AdminClient` se registra siempre que el token esté presente.

## Deployment

### Docker (single image)

```bash
docker build -t my-bff .
docker run --rm -p 3000:3000 --env-file .env my-bff
```

### Docker Compose (api + redis)

```bash
docker compose up --build
```

`compose.yml` lanza Redis 7 con healthcheck y la API depende de él. `REDIS_URL` se inyecta automáticamente al servicio `api`.

## Scripts

| Comando | Acción |
|---|---|
| `npm run init` / `bootstrap` | Validar Node, copiar `.env`, instalar, typecheck |
| `npm run dev` | tsx watch con hot reload |
| `npm run build` | Compila TypeScript a `dist/` |
| `npm start` | Corre `dist/server.js` |
| `npm run typecheck` | `tsc --noEmit` |
| `npm run lint` | ESLint |
| `npm run format` | Prettier write |
| `npm test` | Vitest |

## Endpoints incluidos

- `GET /health` — status-page style, ver sección abajo
- `GET /docs` — Swagger UI

## Health checks (status-page style)

`/health` corre cada check registrado en paralelo y agrega un status global. Pensado para uptime monitors estilo Datadog / BetterStack.

```json
{
    "status": "ok",
    "timestamp": "2026-05-05T16:03:23.552Z",
    "uptime": 1.26,
    "checks": [
        { "name": "cache", "status": "ok", "latencyMs": 1, "details": { "backend": "memory" } },
        { "name": "shopify-storefront", "status": "ok", "latencyMs": 234, "details": { "shopName": "Foo Store" } },
        { "name": "shopify-admin", "status": "ok", "latencyMs": 198, "details": { "shopName": "Foo Store" } }
    ]
}
```

Status global: `down` si algún check está `down`, `degraded` si alguno está `degraded`, `ok` en caso contrario. HTTP siempre devuelve 200 — los uptime monitors leen `body.status`.

**Registrar un check propio:**

```ts
// En cualquier punto donde tengas acceso al cradle
const { healthCheckRegistry, productsShopifyClient } = app.diContainer.cradle;

healthCheckRegistry.register('products', async () => {
    await productsShopifyClient.getProducts({ first: 1 });
    return { status: 'ok' };
}, { timeoutMs: 3000 });
```

El registry rellena `name` y `latencyMs` automáticamente. Si la fn lanza, el check se marca como `down` con el mensaje del error. Hay timeout default de 3s (configurable por check).

Los checks built-in viven en `src/shared/health/checks/`. La inicialización está en `src/infrastructure/health/baseline.ts` — ese archivo tiene un marker `<generator:health-checks>` donde el CLI inserta los checks de cada módulo seleccionado.

## Validación con Zod

El type provider de Zod ya está cableado en `app.ts`. Define schemas Zod en `presentation/schemas/<module>.schema.ts` y úsalos directamente en las routes:

```ts
import { z } from 'zod';
import type { FastifyPluginAsyncZod } from 'fastify-type-provider-zod';

const bodySchema = z.object({
    email: z.string().email(),
    quantity: z.number().int().min(1),
});

export const fooRoutes: FastifyPluginAsyncZod = async (fastify) => {
    fastify.post(
        '/foo',
        {
            schema: {
                tags: ['Foo'],
                body: bodySchema,
                response: { 200: z.object({ ok: z.literal(true) }) },
            },
        },
        async (req, reply) => {
            // req.body ya está tipado como z.infer<typeof bodySchema>
            return reply.send({ ok: true });
        },
    );
};
```

Errores de validación caen al global error handler (`src/shared/errors/error-handler.ts`) que los detecta como `ZodError` y devuelve la envelope estándar con `details: [{ field, message }]`.

## Cache

```ts
// Inyectado vía cradle
const value = await cacheService.get<MyType>('users:42');
await cacheService.set('users:42', user, 300); // TTL 300s
console.log(cacheService.backend); // 'memory' | 'redis'
```

Para agregar un backend nuevo (e.g. Memcached), implementa `CacheAdapter` (`src/shared/cache/cache-adapter.ts`) y elígelo en `infra.container.ts`.

## Errores

Toda respuesta de error sale del handler global con esta envelope:

```json
{
  "status": "error",
  "code": "VALIDATION_ERROR",
  "message": "...",
  "details": [{ "field": "email", "message": "..." }]
}
```

Lanza errores tipados desde tus use cases:

```ts
throw AppError.notFound('Product not found');
throw AppError.validation('Bad input', [{ field: 'qty', message: 'min 1' }]);
throw AppError.upstream('Shopify down');
```
