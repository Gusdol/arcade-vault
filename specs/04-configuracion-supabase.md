# SPEC 04 — Configuración de Supabase

> **Status:** Implemented
> **Depends on:** SPEC 01, SPEC 03
> **Date:** 2026-12-24
> **Objective:** Conectar el proyecto Next.js con Supabase mediante un cliente de servidor y uno de navegador, con una ruta de desarrollo que comprueba la conexión.

---

## Por qué existe este spec

El login, las puntuaciones y los rankings siguen siendo simulados. Los specs que los hagan reales necesitan una conexión con Supabase ya probada. Este spec entrega solo esa base: ninguna pantalla cambia.

---

## Scope

**In:**

- Dependencias `@supabase/supabase-js` y `@supabase/ssr`.
- Dos variables de entorno, documentadas en `.env.example`.
- Lectura y validación de esas variables en `app/lib/supabase/env.ts`.
- Cliente de navegador en `app/lib/supabase/client.ts`.
- Cliente de servidor en `app/lib/supabase/server.ts`, con sesión en cookies.
- Ruta `GET /api/supabase/health`, activa solo en desarrollo.

**Out of scope (para specs futuros):**

- Autenticación: registro, inicio y cierre de sesión, OAuth y usuario en la Nav.
- `proxy.ts` para renovar la sesión.
- Tablas, políticas de Row Level Security y datos iniciales.
- Flujo de migraciones y carpeta `supabase/`.
- Tipos TypeScript generados a partir del esquema.
- Puntuaciones, rankings y actividad reales.
- Clave secreta y cliente administrador.
- Realtime, Storage y Edge Functions.
- Tests automatizados (no hay test runner).

---

## Data model

Este spec no crea tablas ni otros datos persistentes. Introduce estas interfaces:

```ts
// app/lib/supabase/env.ts
export class MissingSupabaseEnvError extends Error {}
export function getSupabaseEnv(): { url: string; publishableKey: string };

// app/lib/supabase/client.ts
export function createClient(): SupabaseClient;

// app/lib/supabase/server.ts
export async function createClient(): Promise<SupabaseClient>;

// app/api/supabase/health/route.ts
type HealthResponse = { ok: true } | { ok: false; reason: "missing-env" | "connection-failed" };
```

### Variables de entorno

| Variable                               | Contenido                                       | Valor en `.env.example` |
| -------------------------------------- | ----------------------------------------------- | ----------------------- |
| `NEXT_PUBLIC_SUPABASE_URL`             | URL del proyecto                                | vacío                   |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Clave publicable, con prefijo `sb_publishable_` | vacío                   |

Convenciones:

- Los valores reales van en `.env.local`, que git ya ignora.
- Cada variable se lee con su nombre completo, como `process.env.NEXT_PUBLIC_SUPABASE_URL`. Next.js no sustituye en el navegador las lecturas dinámicas ni la desestructuración de `process.env`.
- `getSupabaseEnv` trata una cadena vacía como variable ausente.
- `MissingSupabaseEnvError` nombra las variables que faltan y no incluye ningún valor.
- Las variables se leen al llamar a `createClient`, no al cargar el módulo.

---

## Comportamiento de los clientes

- El cliente de navegador usa `createBrowserClient` de `@supabase/ssr`.
- El cliente de servidor usa `createServerClient` de `@supabase/ssr`, con `getAll` y `setAll` sobre `await cookies()`.
- El cliente de servidor se crea en cada petición. No se guarda en una variable global.
- `setAll` ignora el error que se produce al escribir cookies desde un Server Component, donde no está permitido.

---

## Comprobación de conexión

La ruta consulta con el cliente de servidor una tabla que no existe, `__health_check`. La respuesta demuestra que la URL es correcta y que la clave es válida, sin necesidad de crear tablas.

| Situación                                                                    | HTTP | Respuesta                                    |
| ---------------------------------------------------------------------------- | ---- | -------------------------------------------- |
| `NODE_ENV` distinto de `development`                                         | 404  | sin cuerpo, sin llamar a Supabase            |
| Falta alguna variable                                                        | 500  | `{ ok: false, reason: "missing-env" }`       |
| Supabase responde con el código `PGRST205` (tabla no encontrada) o sin error | 200  | `{ ok: true }`                               |
| Cualquier otro error, clave no válida o más de 5 segundos                    | 503  | `{ ok: false, reason: "connection-failed" }` |

- La causa del fallo se registra con `console.error` solo en el servidor. Incluye el código y el estado HTTP, pero no la clave.

Comprobado el 2026-12-24 contra el proyecto remoto: con una clave válida la consulta devuelve HTTP 404 y `PGRST205`; con una clave no válida devuelve HTTP 401.

---

## Estructura de archivos

```
app/
  lib/supabase/env.ts               (nuevo)
  lib/supabase/client.ts            (nuevo)
  lib/supabase/server.ts            (nuevo)
  api/supabase/health/route.ts      (nuevo)
.env.example                        (modificado: 2 variables)
package.json, package-lock.json     (modificados: 2 dependencias)
```

---

## Implementation plan

Antes de escribir código, leer en `node_modules/next/dist/docs/app/`: `getting-started/route-handlers.md`, `api-reference/functions/cookies.md` y `guides/environment-variables.md`. Leer también la guía de Supabase "Create a Supabase client for SSR" (`https://supabase.com/docs/guides/auth/server-side/creating-a-client`).

1. **Dependencias y variables.** Instalar `@supabase/supabase-js` y `@supabase/ssr`. Añadir las 2 variables a `.env.example` y sus valores a `.env.local`, sin alterar las que ya existen. Verificar: `npm run build` termina sin errores.
2. **Cliente de servidor.** Crear `env.ts` y `server.ts`. Verificar: `npx tsc --noEmit` y `npm run lint` terminan sin errores.
3. **Ruta de comprobación.** Crear `app/api/supabase/health/route.ts`. Verificar: con `npm run dev`, `curl -i http://localhost:3000/api/supabase/health` devuelve 200 y `{"ok":true}`.
4. **Cliente de navegador.** Crear `client.ts`. Para verificarlo, llamarlo temporalmente desde un Client Component con la misma consulta a `__health_check` y ver `PGRST205` en la consola. Quitar esa llamada antes de cerrar el paso.

---

## Acceptance criteria

- [x] `npm run lint` y `npx tsc --noEmit` terminan sin errores.
- [x] `npm run build` termina sin errores sin ninguna variable de entorno de Supabase definida.
- [x] Sin las variables de Supabase, `/`, `/juegos`, `/login`, `/salon` y `/acerca-de` responden 200.
- [x] Con `npm run dev` y las variables correctas, `GET /api/supabase/health` devuelve 200 y `{"ok":true}`.
- [x] Con una clave no válida, la ruta devuelve 503 y `connection-failed`.
- [x] Con una URL inaccesible, la ruta devuelve 503 y `connection-failed` en menos de 10 segundos.
- [x] Si falta una variable, la ruta devuelve 500 y `missing-env`, y el servidor registra el nombre de esa variable.
- [x] Con `npm run build` y `npm run start`, la ruta devuelve 404.
- [x] El cliente de navegador recibe `PGRST205` al consultar `__health_check` desde un Client Component.
- [x] Al terminar, ningún componente contiene la llamada temporal del paso 4.
- [x] `.env.example` contiene las 2 variables nuevas sin valor y conserva las 3 de Resend.
- [x] `git status` no muestra `.env.local`.
- [x] Ningún archivo versionado contiene una clave de Supabase.
- [x] No existen `proxy.ts` ni la carpeta `supabase/`.

---

## Decisions

- **Sí:** solo la base. Autenticación y puntuaciones tienen decisiones propias y se verifican mejor por separado.
- **Sí:** clientes de servidor y de navegador con `@supabase/ssr`. Dejan lista la sesión en cookies para el spec de autenticación.
- **No:** solo cliente de servidor. Habría que ampliarlo para usar Realtime u OAuth desde el navegador.
- **No:** gestión de migraciones. El usuario la excluyó por ahora; se decidirá en el primer spec que cree tablas.
- **No:** `proxy.ts`. Se ejecutaría en cada petición sin ninguna sesión que renovar. Lo añade el spec de autenticación.
- **Sí:** fallar solo al usar el cliente. Es el mismo criterio que Resend en el SPEC 03.
- **No:** detener el build si faltan variables. Obligaría a configurar Supabase para trabajar en cualquier pantalla.
- **Sí:** archivos en `app/lib/supabase/`. Respeta la decisión del SPEC 01 de mantener todo bajo `app/`.
- **No:** `lib/supabase/` en la raíz, como en los ejemplos oficiales.
- **Sí:** clave publicable (`sb_publishable_`). Supabase la recomienda para aplicaciones nuevas.
- **No:** clave `anon` heredada.
- **No:** clave secreta. Ignora Row Level Security y nada la necesita hoy.
- **Sí:** ruta de comprobación solo en desarrollo. Permite repetir el diagnóstico sin exponer un endpoint público.
- **No:** crear una tabla solo para probar la conexión. La respuesta `PGRST205` ya basta.
- **Sí:** quitar la prueba del cliente de navegador al terminar. Ninguna pantalla lo usa todavía.

---

## Risks

| Riesgo                                                                                               | Mitigación                                                                                                             |
| ---------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------- |
| La clave publicable es visible en el navegador. Una tabla sin Row Level Security quedaría expuesta.  | Hoy no hay tablas. Cada spec que cree una debe activar Row Level Security y definir sus políticas.                     |
| Las variables `NEXT_PUBLIC_` se fijan durante el build.                                              | Definirlas en el entorno de despliegue antes de `npm run build`. Cambiarlas exige un build nuevo.                      |
| Las versiones actuales de `@supabase/supabase-js` requieren Node 22 o superior.                      | El entorno local usa Node 24. Comprobar la versión del entorno de despliegue.                                          |
| Con `cacheComponents`, el cliente de servidor lee cookies y no puede usarse dentro de `"use cache"`. | Los specs futuros lo usarán dentro de `<Suspense>` o definirán un cliente sin cookies para datos públicos.             |
| PostgREST cambia el código `PGRST205`.                                                               | La ruta devolvería `connection-failed` y el registro del servidor mostraría el código nuevo. Solo afecta a desarrollo. |

---

## Lo que **no** está en este spec

- Autenticación y `proxy.ts`.
- Tablas, Row Level Security y migraciones.
- Puntuaciones, rankings y actividad reales.
- Clave secreta y cliente administrador.

Cada uno, si llega, va en su propio spec.
