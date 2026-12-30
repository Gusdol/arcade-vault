# SPEC 06 — Catálogo y leaderboard en Supabase

> **Status:** Implemented
> **Depends on:** SPEC 01, SPEC 02, SPEC 04, SPEC 05
> **Date:** 2026-12-29
> **Objective:** Guardar en Supabase el catálogo de juegos y la estructura de puntuaciones, y mostrar rankings reales de solo lectura en la ficha, la biblioteca y el salón.

---

## Por qué existe este spec

El catálogo vive en el código y los rankings se inventan a partir del id de cada juego. Este spec crea las primeras tablas del proyecto y conecta las pantallas a ellas.

Solo podrán guardar puntuaciones los usuarios registrados, y todavía no hay autenticación. Por eso este spec entrega la lectura. El orden previsto es: este spec, el de autenticación y el de guardado. Hasta entonces los rankings estarán vacíos.

---

## Scope

**In:**

- Carpeta `supabase/migrations/` con el SQL versionado, aplicado al proyecto remoto con el MCP de Supabase.
- Tablas `games`, `profiles` y `scores`, con Row Level Security.
- Vistas `leaderboard` y `game_stats`.
- Los 8 juegos actuales insertados en `games`.
- Catálogo leído de Supabase en `/`, `/juegos`, `/juegos/[id]`, `/juegos/[id]/jugar` y `/salon`.
- Ranking real en la ficha (10 primeros) y en el salón (12 primeros por juego).
- "Mejor global", "Partidas" y "MEJOR PUNTUACIÓN" calculados a partir de `scores`.
- Estados de carga, vacío y error.
- Retirada de las puntuaciones simuladas de `app/data/games.ts`.

**Out of scope (para specs futuros):**

- Autenticación, `proxy.ts` y creación de perfiles.
- Guardado de puntuaciones y protección contra trampas.
- Cambios en el modal "FIN DEL JUEGO". Sigue mostrando "▸ PUNTUACIÓN GUARDADA_" sin guardar nada.
- "ACTIVIDAD EN VIVO" de la portada, que sigue usando `app/data/activity.ts`.
- Tipos TypeScript generados a partir del esquema.
- Realtime, paginación y rankings por día o semana.
- Panel para editar el catálogo.
- Tests automatizados (no hay test runner).

---

## Data model

### Tablas

```sql
create table public.games (
  id         text primary key,
  title      text not null,
  short      text not null,
  long       text not null,
  cat        text not null check (cat in ('ARCADE', 'PUZZLE', 'SHOOTER', 'VERSUS')),
  cover      text not null,
  color      text not null check (color in ('cyan', 'magenta', 'yellow', 'green')),
  controls   text,                    -- null: "TECLADO / TÁCTIL"
  sort_order integer not null unique  -- orden actual del catálogo, de 1 a 8
);

create table public.profiles (
  id         uuid primary key references auth.users (id) on delete cascade,
  name       text not null unique check (char_length(name) between 1 and 10 and name = upper(name)),
  created_at timestamptz not null default now()
);

create table public.scores (
  id         bigint generated always as identity primary key,
  game_id    text not null references public.games (id),
  user_id    uuid not null references public.profiles (id) on delete cascade,
  score      integer not null check (score >= 0),
  created_at timestamptz not null default now()
);

create index scores_ranking_idx on public.scores (game_id, user_id, score desc, created_at);
create index scores_user_id_idx on public.scores (user_id);
```

### Vistas

Ambas usan `with (security_invoker = true)`, para que se apliquen las políticas de las tablas.

| Vista         | Columnas                                             | Contenido                                                               |
| ------------- | ---------------------------------------------------- | ----------------------------------------------------------------------- |
| `leaderboard` | `game_id`, `rank`, `name`, `score`, `created_at`     | La mejor partida de cada jugador en cada juego, con su posición.        |
| `game_stats`  | `game_id`, `best` (null si no hay partidas), `plays` | Una fila por juego, también sin partidas. `plays` cuenta las guardadas. |

- `rank` se calcula con `row_number()` por juego: mayor puntuación, después fecha más antigua y después `scores.id` menor.
- Si un jugador repite su mejor marca, cuenta la partida más antigua.

### Permisos

- Row Level Security activo en las 3 tablas.
- Cada tabla tiene una única política: `select` para `anon` y `authenticated`.
- La migración retira todos los permisos de `anon` y `authenticated` sobre las tablas y vistas, y después concede solo `select`. No depende de los permisos por defecto del proyecto.
- No hay políticas de escritura. Las añaden los specs de autenticación y guardado.

### Tipos y funciones

```ts
// app/data/games.ts: conserva Category, CategoryFilter, CoverClass y CATS
export type Game = {
  id: string;
  title: string;
  short: string;
  long: string;
  cat: Category;
  cover: CoverClass;
  color: "cyan" | "magenta" | "yellow" | "green";
  controls: string | null;
};
export type ScoreRow = { rank: number; name: string; score: number; date: string }; // DD/MM/AAAA, UTC
export type GameStats = { best: number | null; plays: number };

// app/lib/supabase/public.ts
export function createPublicClient(): SupabaseClient; // sin cookies ni sesión

// app/lib/catalog.ts
export async function getCatalog(): Promise<Game[] | null>; // null: fallo de lectura

// app/lib/scores.ts
export async function getLeaderboard(gameId: string, limit: number): Promise<ScoreRow[] | null>;
export async function getAllLeaderboards(limit: number): Promise<Record<string, ScoreRow[]> | null>;
export async function getAllGameStats(): Promise<Record<string, GameStats> | null>;
```

Se eliminan `GAMES`, `PLAYERS`, `getGame`, `seededScores`, `seedFromId` y los campos `best` y `plays` de `Game`. El tipo `GameStats` de `app/games/types.ts` es otro distinto y no cambia.

---

## Lectura de datos

- **Catálogo:** una función interna con `"use cache"` y `cacheLife("hours")` lee `games` por `sort_order`. Si falla, lanza un error, para que el fallo no quede en caché.
- **Fallo del catálogo:** `getCatalog` captura el error, espera `connection()` y devuelve `null`. Durante el build, `connection()` detiene el prerenderizado de ese bloque. Así el mensaje de error no queda fijado en el HTML estático y la lectura se repite en cada petición.
- **Rankings y cifras:** sin caché. Las funciones esperan `connection()` antes de consultar.
- **Suspense:** todo componente que lee datos está dentro de `<Suspense>`.
- **Tiempo límite:** cada consulta se cancela a los 5 segundos.
- **Registro:** los fallos se registran con `console.error` solo en el servidor, sin incluir la clave.
- **`generateStaticParams`:** devuelve los ids del catálogo. Si no puede leerlo, devuelve `[{ id: "__placeholder__" }]`, porque Next no admite una lista vacía con `cacheComponents`. La página responde a ese id con `notFound()`.

---

## Comportamiento de las pantallas

| Pantalla                | Con datos                        | Sin partidas                                     | Fallo de lectura                                        |
| ----------------------- | -------------------------------- | ------------------------------------------------ | ------------------------------------------------------- |
| `/`, juegos disponibles | Los 6 primeros juegos            | No aplica                                        | Bloque "SEÑAL PERDIDA"                                  |
| `/`, número de juegos   | Total del catálogo               | No aplica                                        | `—`                                                     |
| `/juegos`               | Tarjetas con su mejor puntuación | `—` en la puntuación                             | Catálogo: "SEÑAL PERDIDA". Solo cifras: `—`             |
| `/juegos/[id]`          | Ficha, cifras y 10 primeros      | "Mejor global" `—`, "Partidas" 0 y mensaje vacío | Catálogo: "SEÑAL PERDIDA". Solo ranking: error en panel |
| `/juegos/[id]/jugar`    | Reproductor actual               | No aplica                                        | "SEÑAL PERDIDA"                                         |
| `/salon`                | Pestañas, podio y tabla de 12    | Mensaje vacío en lugar de podio y tabla          | Catálogo: "SEÑAL PERDIDA". Solo ranking: error en panel |

- **Carga:** la estructura de la página aparece primero. Rankings y cifras muestran un marcador de carga que reserva su espacio.
- **Vacío:** "SIN PUNTUACIONES TODAVÍA" y "SÉ EL PRIMERO".
- **Error:** "SEÑAL PERDIDA" y un botón REINTENTAR, que llama a `router.refresh()`.
- **Podio incompleto:** con 1 o 2 jugadores, los puestos libres muestran `—`.
- **Pestañas del salón:** los rankings de todos los juegos llegan en una sola consulta. Cambiar de pestaña no hace peticiones.
- **"Partidas":** muestra el número con `toLocaleString("es-ES")`.
- **Juego inexistente:** muestra la página 404 arcade. Solo se decide con el catálogo leído; un fallo de lectura nunca muestra la 404.

---

## Estructura de archivos

```
supabase/migrations/
  <version>_create_leaderboard_schema.sql   (nuevo: tablas, vistas, índices y permisos)
  <version>_seed_games.sql                  (nuevo: 8 juegos)
app/
  lib/supabase/public.ts            (nuevo)
  lib/catalog.ts                    (nuevo)
  lib/scores.ts                     (nuevo)
  components/signal-lost.tsx        (nuevo, "use client": error y REINTENTAR)
  components/leaderboard.tsx        (modificado: estados vacío y error)
  components/hall-of-fame.tsx       (modificado: datos reales y sus estados)
  components/library.tsx            (modificado: recibe las cifras)
  components/game-card.tsx          (modificado: mejor puntuación real)
  components/home-games.tsx         (modificado: catálogo de Supabase)
  components/home-stats.tsx         (modificado: total de juegos)
  data/games.ts                     (modificado: solo tipos y CATS)
  page.tsx                          (modificado: Suspense)
  juegos/page.tsx                   (modificado)
  juegos/[id]/page.tsx              (modificado)
  juegos/[id]/jugar/page.tsx        (modificado)
  salon/page.tsx                    (modificado)
  globals.css                       (modificado: carga, vacío y error)
```

`<version>` es la marca de tiempo que Supabase asigna al aplicar la migración, visible en `list_migrations`.

---

## Implementation plan

Antes de escribir código, leer en `node_modules/next/dist/docs/`: `app/api-reference/directives/use-cache.md`, `app/api-reference/functions/connection.md`, `app/api-reference/functions/not-found.md` y `messages/empty-generate-static-params.md`. Usar la skill `frontend-design` para los estados nuevos.

1. **Esquema.** Escribir la migración de tablas, vistas, índices y permisos, y aplicarla con el MCP. Verificar: `list_tables` muestra las 3 tablas con Row Level Security y `get_advisors` no da avisos de seguridad sobre ellas. La aplicación no cambia.
2. **Juegos iniciales.** Escribir y aplicar la migración con los 8 juegos, copiando los textos de `app/data/games.ts`. Verificar: `games` tiene 8 filas y `game_stats` devuelve 8 filas con `best` null y `plays` 0.
3. **Capa de lectura.** Crear `public.ts`, `catalog.ts` y `scores.ts`, todavía sin usar. Verificar: `npx tsc --noEmit` y `npm run lint` terminan sin errores.
4. **Catálogo en pantalla.** Crear `signal-lost.tsx` y leer el catálogo desde Supabase en las 5 rutas. Los rankings siguen simulados y `best` y `plays` se toman temporalmente de `app/data/games.ts`. Verificar: las 5 rutas muestran los mismos juegos que antes, y `npm run build` termina con y sin variables de Supabase.
5. **Ficha y biblioteca reales.** Conectar cifras y ranking, con sus estados de carga, vacío y error. Verificar: `/juegos/asteroides` muestra el estado vacío y `/juegos` muestra `—` en cada tarjeta.
6. **Salón real.** Conectar podio y tabla. Eliminar de `app/data/games.ts` todo lo que ya no se usa. Verificar: `/salon` muestra el estado vacío en las 8 pestañas y no queda ninguna referencia a `seededScores`.
7. **Comprobación con datos.** Insertar con el MCP usuarios, perfiles y puntuaciones de prueba, comprobar los criterios de ranking y borrar esos datos. Verificar: `profiles` y `scores` quedan con 0 filas y no quedan usuarios de prueba en `auth.users`.

---

## Acceptance criteria

**General**

- [ ] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.
- [ ] `npm run build` termina sin errores sin ninguna variable de entorno de Supabase definida.
- [ ] La consola del navegador no muestra errores ni avisos de hidratación en `/`, `/juegos`, `/juegos/asteroides` y `/salon`.
- [ ] `package.json` no tiene dependencias nuevas.
- [ ] Ningún archivo versionado contiene una clave de Supabase.

**Base de datos**

- [ ] Los archivos de `supabase/migrations/` coinciden en versión y nombre con `list_migrations`.
- [ ] `games` contiene 8 filas con los mismos ids, textos y orden que el catálogo anterior.
- [ ] Con la clave publicable se pueden leer `games`, `leaderboard` y `game_stats`.
- [ ] Con la clave publicable, insertar, modificar o borrar filas en `games`, `profiles` y `scores` devuelve un error de permisos.
- [ ] `get_advisors` no muestra avisos de seguridad sobre las tablas y vistas nuevas.

**Pantallas sin partidas**

- [ ] `/juegos` muestra 8 juegos. El buscador y los filtros funcionan como antes.
- [ ] `/juegos/asteroides` muestra "Mejor global" `—`, "Partidas" 0 y "SIN PUNTUACIONES TODAVÍA".
- [ ] `/salon` muestra "SIN PUNTUACIONES TODAVÍA" en las 8 pestañas.
- [ ] `/juegos/no-existe` y `/juegos/no-existe/jugar` muestran la página 404 arcade.
- [ ] ASTEROIDES se puede jugar y su modal se comporta igual que antes.
- [ ] `app/` no contiene `seededScores`, `seedFromId`, `PLAYERS` ni `GAMES`.

**Con datos de prueba**

- [ ] Un jugador con 3 partidas en un juego aparece una vez, con la más alta, y "Partidas" suma 3.
- [ ] Con dos jugadores empatados, va primero quien logró la marca antes.
- [ ] Con 13 jugadores en un juego, la ficha muestra 10 y el salón 12.
- [ ] Con 2 jugadores, el tercer puesto del podio muestra `—`.
- [ ] "Mejor global" y la tarjeta de `/juegos` coinciden con el primer puesto del ranking.
- [ ] Una puntuación insertada aparece al recargar la ficha, sin hacer un build nuevo.
- [ ] Al terminar, `profiles` y `scores` tienen 0 filas.

**Con fallo de Supabase**

- [ ] Tras un build sin variables, `/`, `/juegos`, `/juegos/asteroides`, `/juegos/asteroides/jugar` y `/salon` responden y muestran "SEÑAL PERDIDA" donde faltan juegos.
- [ ] Si falla solo la lectura de puntuaciones, la ficha conserva sus textos y muestra el error en el panel del ranking.
- [ ] Cuando la conexión vuelve, REINTENTAR muestra los datos sin recargar la página.

---

## Decisions

- **Sí:** lectura ahora, autenticación después y guardado al final. Elección del usuario.
- **Sí:** solo los usuarios registrados podrán guardar.
- **No:** guardado como invitado. El usuario lo descartó.
- **Sí:** catálogo completo en la tabla `games`, con una sola fuente de datos.
- **No:** copia local de respaldo. Obligaría a mantener dos catálogos sincronizados.
- **Sí:** las portadas siguen siendo clases CSS. `games.cover` guarda solo el nombre de la clase.
- **Sí:** tabla `profiles` en este spec. `scores` la referencia, así el nombre es único y no se repite en cada partida.
- **Sí:** nombres en mayúsculas y de hasta 10 caracteres. Son las reglas que ya aplica el modal.
- **Sí:** una posición por jugador, con su mejor marca. Se guardan todas las partidas.
- **Sí:** en caso de empate gana la marca más antigua.
- **Sí:** "Mejor global" y "Partidas" calculados. Las cifras inventadas contradirían el ranking.
- **Sí:** rankings vacíos hasta que haya partidas reales.
- **No:** insertar puntuaciones ficticias ni mantener la simulación en los otros 7 juegos.
- **Sí:** el modal "FIN DEL JUEGO" no cambia. El usuario prefirió conservarlo, aunque confirma un guardado que no ocurre.
- **Sí:** catálogo en caché durante horas y rankings sin caché.
- **Sí:** SQL en el repositorio, aplicado con el MCP. No añade dependencias.
- **No:** CLI de Supabase.
- **Sí:** cliente público sin cookies. El de servidor lee cookies y no puede usarse dentro de `"use cache"`.
- **Sí:** vistas en la base de datos. Agrupar las partidas en la aplicación obligaría a descargarlas todas.
- **Sí:** fechas en UTC. El servidor y el navegador muestran siempre el mismo día.

---

## Risks

| Riesgo                                                                                        | Mitigación                                                                                                            |
| --------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------------------------- |
| El modal dice que la puntuación se ha guardado, pero no aparece en el ranking.                | Aceptado por el usuario. Se resuelve en el spec de guardado.                                                          |
| Las migraciones y los datos de prueba van directos al proyecto remoto.                        | Hoy no tiene tablas. Las migraciones solo crean objetos, y el paso 7 borra los datos de prueba por su id.             |
| Un error dentro de `"use cache"` podría detener el build aunque se capture.                   | El paso 4 comprueba el build sin variables. Si falla, verificar las variables antes de llamar a la función con caché. |
| Un build sin conexión a Supabase no prerenderiza las fichas.                                  | Se generan al visitarlas. Un build posterior con conexión vuelve a prerenderizarlas.                                  |
| `notFound()` dentro de `<Suspense>` puede responder con HTTP 200.                             | Next añade `noindex`. Los criterios exigen la página 404 arcade, no el código HTTP.                                   |
| Un cambio en `games` tarda en verse por la caché.                                             | Aceptado: el catálogo casi nunca cambia. Un despliegue nuevo o esperar a la revalidación lo actualiza.                |
| Los identificadores de usuario de `scores` y `profiles` son legibles con la clave publicable. | Son UUID sin datos personales. El correo sigue en `auth.users`, que no es accesible.                                  |

---

## Lo que **no** está en este spec

- Autenticación y creación de perfiles.
- Guardado de puntuaciones, protección contra trampas y cambios en el modal.
- Actividad real en la portada.
- Realtime, paginación y rankings por periodo.

Cada uno, si llega, va en su propio spec.
