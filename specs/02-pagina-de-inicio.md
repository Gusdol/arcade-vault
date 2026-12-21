# SPEC 02 — Página de inicio

> **Status:** implemented
> **Depends on:** SPEC 01
> **Date:** 2026-12-21
> **Objective:** Agregar en `/` la página de inicio de `references/templates/home-about/home.jsx` y mover la Biblioteca a `/juegos`.

---

## Por qué existe este spec

El SPEC 01 puso la Biblioteca en `/`, así que un visitante nuevo entra al catálogo sin saber qué es Arcade Vault. Este spec añade la página de presentación y cambia una ruta que el SPEC 01 dio por cerrada. Donde ambos difieran sobre `/`, la Biblioteca o la Nav, manda este spec.

---

## Scope

**In:**

- Nueva página de inicio en `/` con las 7 secciones de `home.jsx`, en este orden:
  1. Hero: eyebrow "▸ INSERTA UNA MONEDA", título de 3 líneas, subtítulo, 2 botones, indicador "DESLIZA" y 8 siluetas pixel decorativas.
  2. `// 01` "¿POR QUÉ ARCADE VAULT?": 4 tarjetas con icono pixel.
  3. `// 02` "JUEGOS DISPONIBLES AHORA": 6 mini cards y botón "VER TODOS LOS JUEGOS →".
  4. Estadísticas: 3 bloques.
  5. `// 03` "ACTIVIDAD EN VIVO": últimas puntuaciones (7 filas) y top jugadores (5 filas).
  6. `// 04` "PRECIOS": tarjeta del plan único y 3 preguntas frecuentes.
  7. Cierre "¿LISTO PARA JUGAR?".
- La Biblioteca actual (hero + `<Library />`) pasa a `/juegos` sin cambios visuales.
- Nav (escritorio y móvil): enlaces "Inicio" (`/`), "Biblioteca" (`/juegos`) y "Salón de la Fama" (`/salon`). El logo sigue llevando a `/`.
- Los 4 enlaces "volver" que hoy apuntan a `/` pasan a `/juegos` (ver tabla de navegación).
- Datos mock de actividad tipados en `app/data/activity.ts`.
- Estilos de la página portados a `app/globals.css`, dentro de `@layer components`.

**Out of scope (para specs futuros):**

- Página "Acerca de" y formulario de contacto (`about.jsx`), y su enlace en la Nav.
- Animación de aparición al hacer scroll (`useReveal`, `.reveal`).
- Actividad, ranking y estadísticas reales.
- Abrir `/login` directamente en la pestaña "CREAR CUENTA".
- Redirección o contenido distinto en `/` para usuarios con sesión.
- El resto de estilos nuevos de `home-about/styles.css`: gamepad, temas y about.
- Tests automatizados (no hay test runner).

---

## Data model

Nuevo archivo `app/data/activity.ts`. Los valores se copian literal de `home.jsx`.

```ts
export type RecentScore = {
  player: string;
  game: string;     // nombre visible, ej. "Caída"
  score: number;
  ago: string;      // texto ya formateado, ej. "hace 2 min"
  color: "cyan" | "magenta" | "yellow" | "green"; // clase neon-<color>
};

export type TopPlayer = {
  rank: number;
  player: string;
  score: number;
};

export const RECENT_SCORES: RecentScore[]; // 7 filas
export const TOP_PLAYERS: TopPlayer[];     // 5 filas
```

Convenciones:

- `app/data/games.ts` no cambia. Las mini cards usan `GAMES.slice(0, 6)`.
- El primer bloque de estadísticas muestra `GAMES.length` (hoy `8`), sin el signo `+`.
- Los otros dos bloques son texto fijo: "MILES DE PARTIDAS" y "GLOBAL RANKING".
- Las puntuaciones se formatean con `toLocaleString("es-ES")`.

---

## Navegación

| Elemento | Archivo | Destino |
| --- | --- | --- |
| "▶ EXPLORAR JUEGOS" | `home-hero.tsx` | `/juegos` |
| "✦ CREAR CUENTA" | `home-hero.tsx` | `/login` |
| Mini card | `home-games.tsx` | `/juegos/<id>` |
| "VER TODOS LOS JUEGOS →" | `home-games.tsx` | `/juegos` |
| "VER SALÓN →" | `home-activity.tsx` | `/salon` |
| "EMPEZAR GRATIS →" | `home-pricing.tsx` | `/login` |
| "INSERTAR MONEDA →" | `app/page.tsx` | `/juegos` |
| "VOLVER AL VAULT" (404) | `app/not-found.tsx` | `/` pasa a `/juegos` |
| "VOLVER AL VAULT" (Detalle) | `app/juegos/[id]/page.tsx` | `/` pasa a `/juegos` |
| "VOLVER AL VAULT" (modal) | `game-player.tsx` | `/` pasa a `/juegos` |
| "VOLVER A LA BIBLIOTECA" | `hall-of-fame.tsx` | `/` pasa a `/juegos` |
| Enviar login y "JUGAR COMO INVITADO" | `auth-form.tsx` | `/` (sin cambios de código) |

---

## Estructura de archivos

```
app/
  page.tsx                      (reescrito: página de inicio)
  juegos/page.tsx               (nuevo: Biblioteca, movida desde app/page.tsx)
  data/activity.ts              (nuevo)
  components/
    home-hero.tsx               (nuevo: hero + siluetas SVG)
    home-features.tsx           (nuevo: 4 tarjetas + iconos SVG)
    home-games.tsx              (nuevo: mini cards)
    home-stats.tsx              (nuevo)
    home-activity.tsx           (nuevo)
    home-pricing.tsx            (nuevo: plan + FAQ)
    section-head.tsx            (nuevo: "// 0N" + título + línea)
    nav.tsx                     (modificado)
    game-player.tsx             (modificado: 1 enlace)
    hall-of-fame.tsx            (modificado: 1 enlace)
  juegos/[id]/page.tsx          (modificado: 1 enlace)
  not-found.tsx                 (modificado: 1 enlace)
  globals.css                   (modificado)
```

Todos los componentes nuevos son Server Components. La navegación usa `next/link`, no `onClick`.

---

## Implementation plan

Antes de escribir código, leer la guía relevante en `node_modules/next/dist/docs/` y cargar la skill `frontend-design` (ver `CLAUDE.md`). El diseño ya está resuelto: la skill no autoriza a desviarse de la plantilla.

1. **Mover la Biblioteca.** Crear `app/juegos/page.tsx` con el contenido actual de `app/page.tsx`. Cambiar a `/juegos` los 4 enlaces "volver" y el enlace "Biblioteca" de la Nav, activo en `/juegos` y `/juegos/*`. `/` sigue mostrando la Biblioteca hasta el paso 2. Verificar: `/juegos` muestra buscador, chips y 8 cards.
2. **Hero.** Crear `home-hero.tsx`, portar sus estilos y reescribir `app/page.tsx` para mostrarlo. Añadir "Inicio" a la Nav, activo solo en `/`. Verificar: `/` muestra el hero y sus 2 botones navegan.
3. **Secciones 01 y 02.** Crear `section-head.tsx`, `home-features.tsx` y `home-games.tsx` con sus estilos; montarlos en `/`. Verificar: 4 tarjetas y 6 mini cards; cada mini card abre su detalle.
4. **Estadísticas y actividad.** Crear `app/data/activity.ts`, `home-stats.tsx` y `home-activity.tsx` con sus estilos, incluido `.lb-link`. Verificar: 3 bloques, 7 filas de puntuaciones y 5 de top jugadores.
5. **Precios y cierre.** Crear `home-pricing.tsx` y añadir el cierre en `app/page.tsx`, con sus estilos. Verificar: tarjeta "$0 / SIEMPRE", 3 preguntas y botón "INSERTAR MONEDA →".

Reglas para portar estilos en los pasos 2 a 5:

- Fuente: `references/templates/home-about/styles.css`, secciones "HOME PAGE", "ACTIVITY" y "PRICING".
- No portar `.reveal`, `.live-led`, `pulse-led`, `.tp-bar` ni la animación `tickin`.
- `.tick-row` se porta sin `opacity: 0`, para que las filas sean visibles siempre.
- No portar los `transitionDelay` en línea de `home.jsx`: retrasarían el efecto hover.
- El keyframe `bounce` se renombra a `hero-bounce`.
- Para la entrada de la página se usa `animate-fade-in`, ya existente, en lugar de `.fade-in`.

---

## Acceptance criteria

- [ ] `npm run lint` termina sin errores.
- [ ] `npm run build` termina sin errores y prerenderiza `/` y `/juegos`.
- [ ] La consola del navegador no muestra errores ni warnings de hydration en `/` y `/juegos`.
- [ ] `/` muestra el título "EL ARCADE CLÁSICO ESTÁ DE VUELTA" y las 7 secciones en el orden del Scope.
- [ ] `/juegos` muestra el hero "ARCADE VAULT", el buscador, 5 chips y 8 cards.
- [ ] En `/juegos`, escribir "caí" deja solo la card CAÍDA.
- [ ] La sección "JUEGOS DISPONIBLES AHORA" muestra 6 mini cards y cada una navega a `/juegos/<id>` de su juego.
- [ ] El primer bloque de estadísticas muestra `8`, no `12+`.
- [ ] "ACTIVIDAD EN VIVO" muestra 7 últimas puntuaciones y 5 top jugadores.
- [ ] Cada elemento de la tabla de navegación lleva al destino indicado.
- [ ] La Nav muestra "Inicio", "Biblioteca" y "Salón de la Fama", en escritorio y en el panel móvil.
- [ ] La Nav no muestra "Acerca de".
- [ ] "Inicio" está activo solo en `/`.
- [ ] "Biblioteca" está activo en `/juegos`, `/juegos/<id>` y `/juegos/<id>/jugar`, y no en `/`.
- [ ] Con JavaScript desactivado, todas las secciones de `/` son visibles.
- [ ] Con anchos de 375px, 768px y 1280px, `/` no tiene scroll horizontal.
- [ ] Ningún componente nuevo contiene `"use client"`.

---

## Decisions

- **Sí:** solo la página de inicio. "Acerca de" incluye un formulario con sus propias decisiones y va en otro spec.
- **No:** enlace "Acerca de" en la Nav. Llevaría a una 404.
- **Sí:** Biblioteca en `/juegos`. Es el padre natural de `/juegos/[id]`.
- **No:** `/biblioteca`. Separaría el catálogo de sus páginas de detalle.
- **No:** página nueva en `/inicio`. No sería lo primero que ve el visitante.
- **No:** redirección desde la ruta antigua. `/` sigue existiendo con otro contenido.
- **Sí:** los enlaces "volver" apuntan a `/juegos`. Conservan su comportamiento actual, que es volver al catálogo.
- **Sí:** el login y "JUGAR COMO INVITADO" llevan a `/`. Elección del usuario.
- **No:** llevarlos a `/juegos`. Se propuso para ahorrar un clic y se descartó.
- **Sí:** "CREAR CUENTA" y "EMPEZAR GRATIS" abren `/login` en "INICIAR SESIÓN", como en la plantilla.
- **No:** `/login?tab=registro`. Descartado para no tocar la pantalla de Auth.
- **Sí:** `GAMES.length` en estadísticas. La cifra coincide con el catálogo y se actualiza sola.
- **No:** el texto "12+" de la plantilla. Contradice los 8 juegos de la Biblioteca.
- **Sí:** actividad con mock estático tipado, igual que los datos del SPEC 01.
- **Sí:** textos de Precios y del resto de la página literales de la plantilla.
- **Sí:** contenido siempre visible, sin animación al hacer scroll. Evita JavaScript de cliente.
- **Sí:** conservar las animaciones CSS decorativas del hero (siluetas, flecha, cursor y pulso). La regla `prefers-reduced-motion` de `globals.css` ya las detiene.
- **Sí:** ocultar "Iniciar Sesión" de la barra en anchos ≤ 480px. Desbordaba la Nav 27px a 375px; el enlace sigue en el panel móvil.
- **Sí:** bajar el indicador "DESLIZA" respecto a la plantilla (`bottom: -52px` en lugar de `-20px`). En la plantilla se solapa con los botones del hero.
- **No:** barra de progreso `.tp-bar` del top de jugadores. En la plantilla no tiene estilos que la hagan visible.

---

## Risks

| Riesgo | Mitigación |
| --- | --- |
| La página promete funciones que no existen: guardar puntuaciones, ranking global, juegos nuevos cada mes. | Aceptado para el MVP visual. Revisar los textos antes de publicar el sitio. |
| La actividad mock se titula "EN VIVO" y puede parecer real. | Aceptado para el MVP visual. Sustituir por datos reales antes de publicar. |
| Queda algún enlace a `/` que debía ir a `/juegos`. | Buscar `href="/"` en `app/`: solo deben quedar el logo, "Inicio" y "JUGAR COMO INVITADO". |
| `bounce` choca con el keyframe del mismo nombre de Tailwind. | Se renombra a `hero-bounce`. |
| Colisión con clases existentes en `globals.css`. | Buscar cada clase antes de portarla y no redefinir las que ya existan. |

---

## Lo que **no** está en este spec

- Página "Acerca de" y formulario de contacto.
- Animación al hacer scroll.
- Datos reales de actividad, ranking o estadísticas.
- Cambios en la pantalla de Auth.

Cada uno, si llega, va en su propio spec.
