# Contrato de integración de un juego

Lo que un juego debe cumplir para funcionar en Arcade Vault. Describe el código tras SPEC 05 y SPEC 06. Si el código ha cambiado, manda el código.

## Piezas

| Pieza       | Dónde                                        | Qué hace cada juego                           |
| ----------- | -------------------------------------------- | --------------------------------------------- |
| Motor       | `app/games/<id>/engine.ts`                   | Lo crea                                       |
| Contrato    | `app/games/types.ts`                         | Lo implementa                                 |
| Registro    | `app/games/registry.ts`                      | Añade una entrada a `ENGINES`                 |
| Canvas      | `app/components/game-canvas.tsx`             | Nada: monta y destruye el motor               |
| Reproductor | `app/components/game-player.tsx`             | Nada, salvo los límites descritos abajo       |
| Catálogo    | tabla `games`, en `supabase/migrations/`     | Una migración con su ficha                    |
| Portada     | `CoverClass` en `app/data/games.ts` y su CSS | Reutiliza una clase `cover-*` o añade la suya |
| Leaderboard | vistas `leaderboard` y `game_stats`          | Nada: funcionan por `game_id`                 |
| Lectura     | `app/lib/catalog.ts` y `app/lib/scores.ts`   | Nada                                          |

Un juego del catálogo sin entrada en `ENGINES` muestra la animación simulada.

## Motor

Exporta una función `mount<Nombre>` de tipo `MountGame`. El modelo es `app/games/asteroides/engine.ts`.

- TypeScript sin React. No modifica el DOM fuera de su canvas.
- Todo el estado vive dentro de la función. A nivel de módulo solo hay constantes y funciones puras.
- Canvas interno de 800×600, que CSS escala en la pantalla 4:3. Un campo con otra proporción, como el tablero vertical de Tetris, se coloca dentro de esos 800×600 junto a su información propia.
- El movimiento depende del tiempo transcurrido. `dt` tiene un máximo de 50 ms y vuelve a 0 al reanudar.
- La partida empieza al montar. Una partida nueva es un montaje nuevo.
- `onStatsChange` se llama solo cuando cambia algún valor. `onGameOver`, una vez por partida.
- `pause`, `resume` y `destroy` se pueden llamar varias veces. `destroy` cancela el bucle, quita todos los listeners e impide reanudar.
- El motor no dibuja puntuación, vidas, nivel, pausa ni fin de partida: los muestra el reproductor. Sí dibuja lo que el HUD no tiene, como la pieza siguiente.
- No usa `localStorage` ni hace peticiones a Supabase.

### Teclado

- Los listeners van en `window`. Durante la partida se cancela la acción por defecto de las teclas del juego en `keydown` y `keyup`.
- En pausa y con el modal abierto no se intercepta ninguna tecla.
- Se ignoran las pulsaciones con `Ctrl`, `Alt` o `Meta`, pero soltar una tecla cuenta siempre.
- Al pausar o perder el foco la ventana, todas las teclas se dan por soltadas.
- La pausa solo se activa con el botón PAUSA. Una tecla de pausa de la referencia no se porta.

### Ratón y táctil

Ningún juego los usa todavía. Si hacen falta, los listeners van en el canvas y las coordenadas se convierten de píxeles CSS a 800×600.

## Límites del reproductor

`game-player.tsx` se diseñó para ASTEROIDES. El spec debe resolver los que afecten al juego:

- **Valores iniciales fijos.** `INITIAL_STATS` son 0 puntos, 3 vidas y nivel 1. Un juego que empiece con otros valores mostraría datos incorrectos hasta el primer cambio.
- **Juegos sin vidas.** El HUD siempre muestra Vidas, y `—` cuando son 0. Además, con `lives` en 0 el canvas sigue en marcha después de FIN, para terminar la explosión final. Un juego que informe siempre de 0 vidas **no se detendría con FIN**. Hay que cambiar esa condición o acordar otro valor.
- **Victoria.** No hay pantalla propia. `onGameOver` abre siempre el modal "FIN DEL JUEGO".
- **Fin con vidas restantes.** Si `onGameOver` llega con vidas, el canvas se detiene al momento y no termina las animaciones pendientes.
- **HUD común.** Muestra Jugador, Puntuación, Vidas y Nivel. Otros datos, como las líneas, se dibujan en el canvas.

Un cambio en `types.ts`, `game-canvas.tsx` o `game-player.tsx` afecta a todos los juegos. El spec lo incluye en su scope y añade criterios para comprobar que los motores ya integrados y los juegos simulados funcionan igual.

## Catálogo

La ficha vive solo en la tabla `games`.

| Columna      | Valores                                                                     |
| ------------ | --------------------------------------------------------------------------- |
| `id`         | kebab-case, sin tildes. Es la URL y la clave de las puntuaciones            |
| `title`      | en mayúsculas                                                               |
| `short`      | una frase, para la tarjeta                                                  |
| `long`       | 2 o 3 frases, para la ficha                                                 |
| `cat`        | `ARCADE`, `PUZZLE`, `SHOOTER` o `VERSUS`                                    |
| `cover`      | una clase de `CoverClass`                                                   |
| `color`      | `cyan`, `magenta`, `yellow` o `green`                                       |
| `controls`   | etiqueta de la ficha, como `TECLADO`. Con `null` muestra "TECLADO / TÁCTIL" |
| `sort_order` | entero único. La portada muestra los 6 primeros                             |

- Cada cambio es una migración nueva. **Nunca se edita una ya aplicada.**
- Ficha existente: `update` de las columnas que cambian, con `where id = '<id>'`.
- Juego nuevo: `insert`, con el `sort_order` siguiente al mayor.
- No se cambia el `id` de un juego publicado: `scores` lo referencia y la URL dejaría de existir.
- Se aplica con el MCP de Supabase (`apply_migration`). El archivo se llama `<version>_<nombre>.sql`, con la versión que muestra `list_migrations`.
- El MCP actúa sobre el proyecto remoto, que comparten todas las ramas. La ficha se ve en la web en cuanto se renueva la caché, aunque el código no esté desplegado.
- La clase de la portada debe existir en el código antes de aplicar la migración.
- El catálogo está en caché con `cacheLife("hours")`. Un cambio puede tardar en verse hasta que se revalide o haya un despliegue nuevo.

"ACTIVIDAD EN VIVO", en la portada, usa los nombres fijos de `app/data/activity.ts`. Si cambia el título de un juego que aparece ahí, se actualiza también.

## Leaderboard

Un juego con fila en `games` ya tiene ranking en la ficha (10 primeros) y en su pestaña del salón (12 primeros), además de "Mejor global", "Partidas" y "MEJOR PUNTUACIÓN". No necesita tablas, vistas, políticas ni código.

La puntuación del motor debe cumplir:

- Entero entre 0 y 2.147.483.647, el máximo de la columna `integer`.
- **Más es mejor.** El ranking ordena de mayor a menor. Un juego contrarreloj necesita convertir el tiempo en puntos.
- Es la misma que muestra el HUD y la que recibe `onGameOver`.

Tras SPEC 06 los rankings son de solo lectura y están vacíos. El modal muestra "▸ PUNTUACIÓN GUARDADA_" sin guardar nada. El guardado llega en otro spec, después de la autenticación.

## Aspecto y assets

- Paleta: cian `#00f5ff`, magenta `#ff006e`, amarillo `#f5ff00`, verde `#00ff88` y fondo negro. El resplandor es del mismo color que la línea.
- Por defecto, todo se dibuja en el canvas, sin imágenes ni sonido.
- Si el usuario pide assets, van en `public/games/<id>/`. El spec define qué ocurre mientras cargan y si fallan. El sonido necesita además un control para silenciarlo.
- `references/` es solo de consulta: la aplicación nunca importa archivos de ahí.
- No se añaden dependencias a `package.json`.
