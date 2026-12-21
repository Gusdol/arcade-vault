# SPEC 01 — MVP visual de Arcade Vault (5 pantallas)

> **Status:** Implemented
> **Depends on:** —
> **Date:** 2026-12-15
> **Objective:** Portar a Next.js las 5 pantallas de `references/templates/` (Biblioteca, Detalle, Reproductor, Auth, Salón de la Fama) con su Nav y Footer, usando datos mock y solo estado de UI local, sin lógica de negocio.

---

## Por qué existe este spec

`app/page.tsx` sigue siendo el template de Create Next App. El diseño ya existe como prototipo React-UMD en `references/templates/` (navegación por hash, `window.*` globals, `localStorage`). Este spec convierte ese prototipo en rutas reales del App Router para tener la base visual sobre la que specs futuros añadirán auth, juegos reales y puntuaciones persistentes.

---

## Scope

**In:**

- Rutas App Router: `/` (Biblioteca), `/juegos/[id]` (Detalle), `/juegos/[id]/jugar` (Reproductor), `/login` (Auth), `/salon` (Salón de la Fama).
- `app/not-found.tsx` con estilo arcade; ids de juego inexistentes llaman `notFound()`.
- `generateStaticParams` en `/juegos/[id]` y `/juegos/[id]/jugar` con los 8 juegos mock.
- Nav compartida (logo, links con estado activo, contador "CRÉDITOS · 03", botón "Iniciar Sesión", menú móvil con backdrop) y Footer (`© 2026 ARCADE VAULT · HECHO CON PIXELES Y NEÓN · v2.6.0`) en `app/layout.tsx`.
- Datos mock tipados en `app/data/` (portados de `data.jsx`): `GAMES`, `CATS`, `PLAYERS`, `seededScores`.
- Estilos de pantalla portados de `references/templates/styles.css` a `app/globals.css` dentro de `@layer components` (navbar, hero/library, grid/cards, detail, player, fake game, modal, auth, salón, misc).
- Estado de UI local (client components, sin persistencia):
  - Biblioteca: búsqueda por nombre y filtro por categoría; estado vacío "NO HAY RESULTADOS".
  - GameCard: efecto tilt 3D con el ratón.
  - Nav: abrir/cerrar menú móvil; link activo según la ruta.
  - Auth: tabs "INICIAR SESIÓN" / "CREAR CUENTA" (el campo correo aparece solo en "CREAR CUENTA"); enviar el form y "JUGAR COMO INVITADO" navegan a `/`.
  - Salón: tabs por juego que cambian podio y tabla.
  - Reproductor: PAUSA/REANUDAR alterna overlay "EN PAUSA"; FIN abre modal "FIN DEL JUEGO"; GUARDAR PUNTUACIÓN muestra el toast "▸ PUNTUACIÓN GUARDADA_" sin persistir; JUGAR DE NUEVO cierra el modal y reinicia el estado visual; SALIR va a `/juegos/[id]`.
- Usuario siempre invitado: Nav muestra "Iniciar Sesión"; Salón no muestra la fila "TU MEJOR MARCA".
- HUD del Reproductor con valores estáticos: jugador `INVITADO`, puntuación `0`, vidas `♥ ♥ ♥`, nivel `01`; arena CSS animada (nave + enemigos).

**Out of scope (para specs futuros):**

- Autenticación real (login, registro, OAuth Google/GitHub). Los botones sociales son decorativos.
- Juegos jugables reales y puntuación que suba durante la partida (el `setInterval` del template no se porta).
- Guardar puntuaciones (`localStorage`, base de datos o API).
- Usuario logueado: nombre en Nav, menú de cuenta, fila "tu marca" en Salón.
- Contador de créditos funcional.
- Rankings reales; todas las tablas usan `seededScores`.
- Tabs del Salón y filtros de la Biblioteca reflejados en la URL (search params).
- Limpiar los SVG del template de Next en `public/`.
- Tests automatizados (no hay test runner).

---

## Data model

Vive en `app/data/games.ts`. Port tipado de `references/templates/data.jsx`; los valores se copian literal.

```ts
export type Category = "ARCADE" | "PUZZLE" | "SHOOTER" | "VERSUS";
export type CategoryFilter = "TODOS" | Category;

export type CoverClass =
  | "cover-bricks" | "cover-tetro" | "cover-snake" | "cover-glot"
  | "cover-invaders" | "cover-rocas" | "cover-rana" | "cover-duelo";

export type Game = {
  id: string;          // slug usado en /juegos/[id]
  title: string;
  short: string;
  long: string;
  cat: Category;
  cover: CoverClass;   // clase CSS en globals.css
  color: "cyan" | "magenta" | "yellow" | "green"; // variante del botón JUGAR
  best: number;
  plays: string;       // ya formateado, ej. "12.4K"
};

export type ScoreRow = {
  rank: number;
  name: string;
  score: number;
  date: string;        // "DD/MM/2026"
};

export const GAMES: Game[];          // 8 juegos del template
export const CATS: CategoryFilter[]; // ["TODOS", "ARCADE", "PUZZLE", "SHOOTER", "VERSUS"]
export const PLAYERS: string[];      // 18 nombres del template
export function seededScores(seed: number, count?: number): ScoreRow[]; // determinista
export function seedFromId(id: string, scope: "detalle" | "salon"): number; // hash del id completo
export function getGame(id: string): Game | undefined;
```

Convenciones:

- Semillas derivadas del `id` completo con `seedFromId(id, scope)`: Detalle `seedFromId(id, "detalle")` con 10 filas; Salón `seedFromId(id, "salon")` con 12 filas.
- Números con `toLocaleString("es-ES")`.
- `seededScores` es determinista, así servidor y cliente renderizan lo mismo (sin hydration mismatch).

---

## Estructura de archivos

```
app/
  data/games.ts
  components/
    nav.tsx            ("use client": menú móvil, usePathname)
    footer.tsx
    game-card.tsx      ("use client": tilt)
    library.tsx        ("use client": búsqueda + chips + grid)
    leaderboard.tsx
    game-player.tsx    ("use client": pausa, modal, toast)
    auth-form.tsx      ("use client": tabs, inputs controlados)
    hall-of-fame.tsx   ("use client": tabs, podio, tabla)
  layout.tsx           (Nav + <main className="av-main"> + Footer)
  page.tsx             (Biblioteca)
  not-found.tsx
  juegos/[id]/page.tsx
  juegos/[id]/jugar/page.tsx
  login/page.tsx
  salon/page.tsx
  globals.css
```

Las páginas son Server Components; solo componen y pasan datos. La navegación usa `next/link` (no `onClick` + `navigate`).

---

## Implementation plan

Antes de escribir código Next, leer en `node_modules/next/dist/docs/`: `app/api-reference/file-conventions/dynamic-routes.md` (sección "With Cache Components"), `app/api-reference/functions/generate-static-params.md` y la convención de `not-found`.

1. **Datos mock.** Crear `app/data/games.ts` con tipos, `GAMES`, `CATS`, `PLAYERS`, `seededScores` y `getGame`. Verificar: `npm run lint` sin errores.
2. **Estilos.** Portar a `app/globals.css` (`@layer components`) las secciones de `references/templates/styles.css` que faltan: navbar, botones/variantes (`.btn.ghost/.lg/.xl/.pulse/.yellow/.magenta`) si faltan, hero/library, grid/cards, detail, player, fake game, game over modal, auth, salón, misc. No duplicar clases ya presentes. Verificar: `npm run build` sin errores.
3. **Shell.** Crear `nav.tsx` y `footer.tsx`; montarlos en `app/layout.tsx` con `<main className="av-main">`. Reemplazar `app/page.tsx` por un placeholder mínimo. Verificar: `/` muestra Nav, fondo y Footer; el menú móvil abre y cierra.
4. **Biblioteca (`/`).** Crear `game-card.tsx` y `library.tsx`; `app/page.tsx` renderiza hero + `<Library />`. Card y botón JUGAR enlazan a `/juegos/[id]`. Verificar: buscar "caí" deja solo CAÍDA; chip SHOOTER deja 2 juegos; búsqueda sin coincidencias muestra "NO HAY RESULTADOS".
5. **Detalle (`/juegos/[id]`).** Crear `leaderboard.tsx`, la página con `generateStaticParams`, y `notFound()` si `getGame` devuelve `undefined`. Crear `app/not-found.tsx`. Verificar: `/juegos/caida` muestra cover, tags, stats y 10 filas; `/juegos/xyz` muestra la 404 arcade.
6. **Reproductor (`/juegos/[id]/jugar`).** Crear `game-player.tsx` y la página con `generateStaticParams` + `notFound()`. Verificar: PAUSA muestra el overlay; FIN abre el modal; GUARDAR muestra el toast; JUGAR DE NUEVO cierra el modal; SALIR vuelve al detalle.
7. **Auth (`/login`).** Crear `auth-form.tsx` y la página. Verificar: la tab CREAR CUENTA muestra el campo correo; enviar navega a `/`.
8. **Salón (`/salon`).** Crear `hall-of-fame.tsx` y la página. Verificar: el podio muestra 02-01-03; cambiar de tab cambia nombres y puntuaciones; el link "Salón de la Fama" de la Nav aparece activo.

---

## Acceptance criteria

- [ ] `npm run lint` termina sin errores.
- [ ] `npm run build` termina sin errores y prerenderiza las 8 páginas `/juegos/[id]` y las 8 `/juegos/[id]/jugar`.
- [ ] La consola del navegador no muestra errores ni warnings de hydration en ninguna de las 5 rutas.
- [ ] `/` muestra hero "ARCADE VAULT", buscador, 5 chips y 8 cards.
- [ ] Escribir "caí" en el buscador deja solo la card CAÍDA.
- [ ] El chip SHOOTER deja exactamente INVASORES y ROCAS.
- [ ] Una búsqueda sin coincidencias muestra "NO HAY RESULTADOS".
- [ ] Clic en una card navega a `/juegos/<id>` de ese juego.
- [ ] `/juegos/<id>` muestra título, descripción larga, stats y una tabla de 10 puntuaciones con top 1/2/3 resaltados.
- [ ] `/juegos/no-existe` y `/juegos/no-existe/jugar` muestran la página 404 arcade.
- [ ] "JUGAR AHORA" navega a `/juegos/<id>/jugar`.
- [ ] En el Reproductor, PAUSA muestra "EN PAUSA" y el botón cambia a REANUDAR.
- [ ] FIN abre el modal "FIN DEL JUEGO"; GUARDAR PUNTUACIÓN muestra "▸ PUNTUACIÓN GUARDADA_"; JUGAR DE NUEVO cierra el modal.
- [ ] Nada se escribe en `localStorage` en ninguna ruta.
- [ ] `/login` alterna tabs; el campo "Correo electrónico" aparece solo en CREAR CUENTA; enviar navega a `/`.
- [ ] `/salon` muestra podio (02, 01 CAMPEÓN, 03) y tabla de 12 filas; cambiar de tab cambia los datos.
- [ ] La Nav marca "Biblioteca" activa en `/`, `/juegos/*` y `/juegos/*/jugar`, y "Salón de la Fama" activa en `/salon`.
- [ ] Con ancho ≤ 768px aparece el botón hamburguesa; abre el panel móvil y el backdrop lo cierra.
- [ ] La Nav siempre muestra "Iniciar Sesión" y el Salón no muestra la fila "TU MEJOR MARCA".
- [ ] `app/page.tsx` no contiene código del template de Create Next App.

---

## Decisions

- **Sí:** rutas reales del App Router. URLs compartibles y base para la lógica futura.
- **No:** una sola página con estado en hash como el template. No aprovecha Next.
- **Sí:** estilos de pantalla como clases en `globals.css` (`@layer components`). Máxima fidelidad y sigue el patrón ya iniciado.
- **No:** reescribir con utilidades Tailwind en JSX. Más trabajo y riesgo de desviarse del diseño.
- **Sí:** estado de UI local (filtros, tabs, menú, pausa, modal, toast) en client components.
- **No:** score simulado con `setInterval`, login falso ni `localStorage`. Eso es lógica y va en specs futuros.
- **Sí:** usuario siempre invitado. Evita un `MOCK_USER` que habría que eliminar después.
- **Sí:** HUD estático (0 / 3 vidas / nivel 01).
- **Sí:** datos en `app/data/` y componentes en `app/components/` (carpetas sin `page.tsx`, no enrutables).
- **No:** `lib/` + `components/` en la raíz. Elección del usuario: todo bajo `app/`.
- **Sí:** `generateStaticParams` con los 8 juegos. Con `cacheComponents`, leer `params` sin él obliga a usar `<Suspense>` con fallback; los datos son estáticos, así que se prerenderiza todo.
- **No:** `<Suspense>` + fallback de carga para params. Añade un estado de carga innecesario con datos mock.
- **Sí:** `notFound()` + `app/not-found.tsx` para ids inexistentes.
- **No:** redirigir a `/` con id inválido. Oculta el error al usuario.
- **Sí:** un solo spec con un paso por pantalla. Es solo UI con diseño ya resuelto.
- **No:** dividir en 2-3 specs. Fragmenta un trabajo coherente.
- **Sí:** `references/**` en `globalIgnores` de `eslint.config.mjs`. Es el prototipo React-UMD, no código de la app, y rompía `npm run lint`.
- **No:** semillas basadas en `id.length` como el template. `caida` y `rocas` miden lo mismo y mostraban el mismo ranking.
- **Sí:** `/login` como ruta de Auth y `/juegos/[id]/jugar` para el Reproductor.

---

## Risks

- **Params dinámicos con `cacheComponents`:** un id no incluido en `generateStaticParams` se resuelve en runtime. Si el build exige `<Suspense>` para ese caso, seguir la guía de `dynamic-routes.md` y registrarlo en este spec.
- **`usePathname` en la Nav:** con `cacheComponents` un hook de cliente en el layout puede requerir un límite `<Suspense>`. Si el build lo pide, envolver la Nav y anotarlo.
- **Hydration mismatch:** `toLocaleString("es-ES")` y `seededScores` deben dar el mismo resultado en servidor y cliente. `Math.random()` queda prohibido en render.
- **Colisiones CSS:** `globals.css` ya define `.btn`, `.card`, `.crt`, `.modal`, etc. Al portar, comparar con `styles.css` y no duplicar ni sobrescribir reglas existentes.
- **Fuente Courier Prime:** el template la carga y `layout.tsx` no. `--mono` ya tiene JetBrains Mono como primera opción; no se añade Courier Prime.
