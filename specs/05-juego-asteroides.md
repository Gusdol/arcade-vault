# SPEC 05 — Juego ASTEROIDES

> **Status:** Approved
> **Depends on:** SPEC 01, SPEC 02
> **Date:** 2026-12-25
> **Objective:** Sustituir ROCAS por ASTEROIDES, el primer juego jugable del Vault, portando a TypeScript el juego de `references/templates/started-games/02-asteroids`.

---

## Por qué existe este spec

El reproductor muestra hoy la misma animación simulada para los 8 juegos. Este spec conecta el primer juego real y define cómo se enchufa un motor al reproductor común. Los juegos de Tetris y Arkanoid que esperan en `references/` podrán usar la misma interfaz.

---

## Scope

**In:**

- ROCAS pasa a ser ASTEROIDES en el catálogo, con id `asteroides`. El catálogo sigue teniendo 8 juegos.
- Textos de la ficha corregidos: sin OVNIs y con la etiqueta "TECLADO".
- Motor del juego en TypeScript, sin React, en `app/games/asteroides/`.
- Reglas de la referencia: 3 vidas, niveles, asteroides que se parten, invencibilidad al reaparecer y potenciador de disparo triple.
- Aspecto neón con la paleta del Vault.
- HUD del reproductor con puntuación, vidas y nivel reales.
- PAUSA, FIN y JUGAR DE NUEVO conectados al juego.
- Puntuación real en el modal "FIN DEL JUEGO".

**Out of scope (para specs futuros):**

- Guardar puntuaciones en `localStorage` o Supabase. GUARDAR PUNTUACIÓN sigue mostrando solo el mensaje.
- Rankings y "Mejor global" reales.
- Controles táctiles.
- Pantalla de inicio y explicación de los controles.
- Tecla de pausa y pausa automática.
- OVNIs, sonido y mecánicas que no estén en la referencia.
- Los otros 7 juegos, que conservan la animación simulada.
- Tests automatizados (no hay test runner).

---

## Data model

No hay datos persistentes.

### Catálogo

En `app/data/games.ts`, `Game` gana un campo opcional:

```ts
export type Game = {
  // ...campos actuales
  controls?: string; // etiqueta de la ficha; si falta, "TECLADO / TÁCTIL"
};
```

La entrada `rocas` cambia estos valores, en la misma posición del array:

| Campo      | Valor nuevo                                                                                                                                                                                 |
| ---------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `id`       | `asteroides`                                                                                                                                                                                |
| `title`    | `ASTEROIDES`                                                                                                                                                                                |
| `long`     | `Tu nave triangular flota en vacío absoluto. Dispara y rota para dividir asteroides en fragmentos cada vez más pequeños. Atrapa el potenciador 3x y dispara triple durante cinco segundos.` |
| `controls` | `TECLADO`                                                                                                                                                                                   |

`short`, `cat`, `cover`, `color`, `best` y `plays` no cambian. En `app/data/activity.ts`, `"Rocas"` pasa a `"Asteroides"`.

### Interfaz entre motor y reproductor

```ts
// app/games/types.ts
export type GameStats = { score: number; lives: number; level: number };

export type GameCallbacks = {
  onStatsChange: (stats: GameStats) => void; // solo cuando cambia algún valor
  onGameOver: (stats: GameStats) => void; // una vez por partida
};

export type GameHandle = {
  pause: () => void;
  resume: () => void;
  destroy: () => void; // cancela el bucle y quita los listeners
};

export type MountGame = (canvas: HTMLCanvasElement, callbacks: GameCallbacks) => GameHandle;

// app/games/registry.ts
export function getMountGame(id: string): MountGame | undefined;

// app/games/asteroides/engine.ts
export const mountAsteroides: MountGame;
```

Convenciones:

- Todo el estado de la partida vive dentro de `mountAsteroides`. No hay estado mutable a nivel de módulo.
- El motor no importa React ni modifica el DOM fuera de su canvas.
- React guarda solo `GameStats` y el estado de UI. Las posiciones no pasan por React.

---

## Reglas del juego

Los valores salen de `game.js`, que manda si falta algún detalle aquí. Las diferencias son las de "Cambios respecto a la referencia".

| Elemento    | Comportamiento                                                                                        |
| ----------- | ----------------------------------------------------------------------------------------------------- |
| Campo       | 800×600. Nave, balas, asteroides y potenciador reaparecen por el borde opuesto.                       |
| Controles   | `←` `→` giran, `↑` propulsa y `Espacio` dispara. Una pulsación equivale a un disparo.                 |
| Disparo     | Espera mínima de 0,2 s. Cada bala dura 1,1 s.                                                         |
| Asteroides  | Grande 20 puntos, mediano 50, pequeño 100. Grande y mediano se parten en 2 del tamaño siguiente.      |
| Niveles     | El nivel 1 empieza con 4 asteroides grandes. El nivel N empieza con 3 + N.                            |
| Vidas       | 3. Tras perder una, la nave reaparece a los 2 s en el centro, con 3 s de invencibilidad y parpadeo.   |
| Potenciador | Como máximo uno por nivel: 15 % por asteroide destruido y seguro en el quinto. Desaparece a los 12 s. |
| Triple      | 3 balas en abanico durante 5 s. Se conserva al perder una vida o cambiar de nivel.                    |
| Fin         | Al perder la última vida.                                                                             |

### Cambios respecto a la referencia

- El frenado de la nave usa `Math.pow(0.987, dt * 60)` en lugar de `0.987` por fotograma. A 60 Hz es idéntico, y en pantallas más rápidas la nave no frena de más.
- El canvas no dibuja puntuación, vidas, nivel ni "GAME OVER": los muestran el HUD y el modal. Sí dibuja el indicador `3x` con los segundos restantes.
- `Espacio` no reinicia la partida. Lo hace JUGAR DE NUEVO.

### Aspecto

| Elemento                | Color                                               |
| ----------------------- | --------------------------------------------------- |
| Nave y su explosión     | cian `#00f5ff`                                      |
| Asteroides y fragmentos | magenta `#ff006e`                                   |
| Balas                   | amarillo `#f5ff00`                                  |
| Potenciador e indicador | verde `#00ff88`                                     |
| Llama del propulsor     | naranja de la referencia, `rgba(255, 130, 0, 0.85)` |
| Fondo                   | negro `#000`                                        |

Las formas, los tamaños y los grosores son los de la referencia. Las líneas llevan un resplandor del mismo color.

---

## Comportamiento del reproductor

- **Inicio:** la partida empieza al abrir `/juegos/asteroides/jugar`, sin pantalla previa.
- **HUD:** muestra la puntuación con `toLocaleString("es-ES")`, un `♥` por vida restante y el nivel con dos cifras. Con 0 vidas muestra `—`.
- **PAUSA:** congela la partida y muestra "EN PAUSA". Solo la activa el botón. REANUDAR continúa desde el mismo punto.
- **FIN:** detiene la partida y abre el modal con la puntuación actual.
- **Última vida:** abre el mismo modal con la puntuación final.
- **JUGAR DE NUEVO:** empieza una partida nueva con 0 puntos, 3 vidas y nivel 1.
- **Salir de la ruta:** destruye la partida. Al volver, empieza una nueva.
- **Otros 7 juegos:** conservan la animación simulada y el HUD estático actual.

### Teclado

- Durante la partida, el motor cancela la acción por defecto de sus 4 teclas en `keydown` y `keyup`. Así la página no se desplaza y `Espacio` no pulsa el botón que tenga el foco.
- En pausa y con el modal abierto no intercepta ninguna tecla.
- Ignora las pulsaciones con `Ctrl`, `Alt` o `Meta`, para no bloquear atajos del navegador.
- Al pausar o perder el foco la ventana, da por soltadas todas las teclas. Perder el foco no pausa la partida.

---

## Estructura de archivos

```
app/
  games/types.ts                    (nuevo)
  games/registry.ts                 (nuevo)
  games/asteroides/engine.ts        (nuevo)
  components/game-canvas.tsx        (nuevo, "use client": monta y destruye el motor)
  components/game-player.tsx        (modificado: HUD real, pausa, fin y reinicio)
  data/games.ts                     (modificado: ASTEROIDES y campo controls)
  data/activity.ts                  (modificado: nombre del juego)
  juegos/[id]/page.tsx              (modificado: etiqueta de controles)
  globals.css                       (modificado: estilo del canvas)
```

---

## Implementation plan

Antes de escribir código, leer en `node_modules/next/dist/docs/app/` la guía `api-reference/config/next-config-js/cacheComponents.md`, por la conservación de rutas ocultas. Usar la skill `frontend-design` para el aspecto neón.

1. **Catálogo.** Cambiar ROCAS por ASTEROIDES en `games.ts` y `activity.ts`, añadir `controls` y usarlo en la ficha. Verificar: `/juegos/asteroides` muestra los textos nuevos y la etiqueta "TECLADO"; su reproductor sigue con la animación simulada.
2. **Motor.** Crear `types.ts` y `asteroides/engine.ts`, todavía sin usar. Verificar: `npx tsc --noEmit` y `npm run lint` terminan sin errores.
3. **Juego en pantalla.** Crear `registry.ts` y `game-canvas.tsx`, y mostrar el canvas en `GamePlayer` cuando el juego esté en el registro. Verificar: en `/juegos/asteroides/jugar` se puede girar, propulsar, disparar y partir asteroides; `/juegos/caida/jugar` no cambia.
4. **HUD y ciclo de partida.** Conectar puntuación, vidas, nivel, PAUSA, FIN, fin de partida y JUGAR DE NUEVO. Verificar: jugar una partida completa, reiniciar, salir y volver a entrar.

---

## Acceptance criteria

- [ ] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.
- [ ] La consola del navegador no muestra errores ni avisos de hidratación en `/juegos/asteroides/jugar`.
- [ ] `/juegos` muestra 8 juegos, con ASTEROIDES y sin ROCAS.
- [ ] `/juegos/rocas` y `/juegos/rocas/jugar` muestran la página 404 arcade.
- [ ] La portada, `/juegos` y `/salon` no muestran el nombre "Rocas".
- [ ] La ficha de ASTEROIDES muestra "TECLADO" y no menciona OVNIs. Las otras 7 muestran "TECLADO / TÁCTIL".
- [ ] La partida empieza al abrir el reproductor, con 4 asteroides grandes, 0 puntos, 3 vidas y nivel 01.
- [ ] `←`, `→`, `↑` y `Espacio` controlan la nave y no desplazan la página.
- [ ] Mantener pulsado `Espacio` dispara una sola vez.
- [ ] Destruir un asteroide grande, mediano y pequeño suma 20, 50 y 100 puntos en el HUD.
- [ ] Un asteroide grande se parte en 2 medianos, y uno mediano en 2 pequeños.
- [ ] El potenciador aparece como muy tarde con el quinto asteroide destruido del nivel. Al recogerlo, cada disparo lanza 3 balas durante 5 segundos.
- [ ] Chocar resta una vida en el HUD. La nave reaparece a los 2 segundos y parpadea mientras es invencible.
- [ ] Al destruir todos los asteroides, el HUD pasa a nivel 02 y aparecen 5 asteroides grandes.
- [ ] PAUSA congela todo el canvas. REANUDAR continúa sin saltos de posición.
- [ ] Tras pulsar PAUSA y REANUDAR con el ratón, `Espacio` dispara y no vuelve a pausar.
- [ ] FIN y la pérdida de la última vida abren el modal con la misma puntuación que muestra el HUD.
- [ ] En el modal se pueden escribir las iniciales, y GUARDAR PUNTUACIÓN muestra "▸ PUNTUACIÓN GUARDADA_".
- [ ] JUGAR DE NUEVO empieza una partida con 0 puntos, 3 vidas y nivel 01.
- [ ] Al salir a la ficha y volver a entrar, empieza una partida nueva con velocidad normal.
- [ ] El canvas mantiene la proporción 4:3 y no desborda la pantalla CRT con anchos de 375 px y 1280 px.
- [ ] Los otros 7 reproductores conservan la animación simulada, el HUD estático, PAUSA y FIN.
- [ ] Ninguna partida escribe en `localStorage` ni hace peticiones a Supabase.
- [ ] `package.json` no tiene dependencias nuevas.

---

## Decisions

- **Sí:** sustituir ROCAS. Era el mismo juego en versión simulada, y mantener ambos duplicaría el catálogo.
- **No:** conservar el id `rocas` o añadir una entrada nueva. Elección del usuario.
- **No:** redirigir `/juegos/rocas`. La URL deja de existir y responde con la 404 arcade.
- **Sí:** aceptar que cambie el ranking simulado del juego. Se genera a partir del id.
- **Sí:** conservar la clase `cover-rocas`. Es un nombre interno y la portada no cambia.
- **Sí:** guardado solo visual. La persistencia necesita tablas, Row Level Security y protección contra trampas, y sirve a todos los juegos.
- **Sí:** paleta neón del Vault en lugar de las líneas blancas de la referencia.
- **Sí:** solo teclado. En móvil el juego se ve, pero no se puede controlar.
- **Sí:** inicio inmediato, como en la referencia.
- **No:** pantalla de inicio con controles. El usuario la descartó; la ficha solo indica "TECLADO".
- **Sí:** pausa solo con el botón.
- **No:** tecla P ni pausa automática. El usuario las descartó.
- **Sí:** corregir los textos de la ficha en lugar de añadir OVNIs.
- **Sí:** motor sin React y reproductor común. HUD, pausa y modal no se duplican en cada juego.
- **No:** un reproductor propio para ASTEROIDES, ni un `iframe` con el HTML original. El `iframe` complicaría el HUD y el teclado.
- **Sí:** canvas interno fijo de 800×600, escalado con CSS. Coincide con el 4:3 de la pantalla CRT y conserva las medidas de la referencia.
- **Sí:** frenado según el tiempo transcurrido. Es la única corrección de física sobre la referencia.

---

## Risks

| Riesgo                                                                                                   | Mitigación                                                                                                   |
| -------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| Con `cacheComponents`, Next conserva la ruta oculta al navegar. El juego podría seguir activo sin verse. | `game-canvas.tsx` llama a `destroy` en la limpieza del efecto. Al volver, el efecto monta una partida nueva. |
| En desarrollo, React puede montar el efecto dos veces y dejar dos bucles activos.                        | `destroy` cancela `requestAnimationFrame` y quita todos los listeners. No hay estado a nivel de módulo.      |
| El resplandor con `shadowBlur` puede bajar los fotogramas con muchos asteroides.                         | Limitar el desenfoque. Si no basta, dibujar una segunda línea ancha y translúcida en lugar de `shadowBlur`.  |
| Sin pausa automática, la partida sigue si la ventana pierde el foco pero permanece visible.              | Aceptado por el usuario. Las teclas se dan por soltadas, y `dt` tiene un máximo de 50 ms para evitar saltos. |
| Quien juega por primera vez no ve los controles.                                                         | Aceptado por el usuario. Una pantalla de inicio puede llegar en otro spec.                                   |

---

## Lo que **no** está en este spec

- Puntuaciones persistentes y rankings reales.
- Controles táctiles, pantalla de inicio y tecla de pausa.
- OVNIs y sonido.
- Los otros 7 juegos.

Cada uno, si llega, va en su propio spec.
