# Plantilla del spec de un juego

Forma que debe tener el spec. **No se copia literalmente**: cada sección se rellena con los datos del juego y se elimina lo que no aplique. Los textos entre `<...>` son huecos y ninguno puede quedar en el resultado. Las notas en cursiva son instrucciones y tampoco se copian.

Las reglas generales de `.claude/skills/spec/template.md` siguen vigentes: una idea por frase, nombres concretos, sin TODO y sin funciones completas.

---

```markdown
# SPEC NN — Juego <TÍTULO>

> **Status:** Draft
> **Depends on:** SPEC 05, SPEC 06
> **Date:** <AAAA-MM-DD>
> **Objective:** <Una frase: qué juego se añade, sobre qué ficha y de dónde sale.>

---

## Scope

**In:**

- Motor de <TÍTULO> en TypeScript, en `app/games/<id>/`.
- <Reglas principales, en una línea.>
- <Ficha nueva, o cambios en la ficha existente.>
- <Cambios en el reproductor o en el contrato, si los hay.>
- Ranking del juego en la ficha, la biblioteca y el salón, de solo lectura.

**Out of scope (para specs futuros):**

- Autenticación y guardado de puntuaciones.
- <Mecánicas de la referencia que no se portan.>
- <Táctil, sonido u otras ideas descartadas en las preguntas.>
- Tests automatizados (no hay test runner).

---

## Data model

### Ficha del catálogo

_Todas las columnas si es un juego nuevo; solo las que cambian si la ficha existe._

| Columna | Valor |
| ------- | ----- |

Migración: `<version>_<nombre>.sql`, con <un `insert` | un `update`> sobre `games`. No cambia el esquema.

### Interfaz con el reproductor

_`mount<Nombre>: MountGame`. Qué significan `score`, `lives` y `level` en este juego y con qué valores empiezan. Si cambia `app/games/types.ts`, los tipos exactos. Si no cambia, decirlo._

---

## Reglas del juego

_Una fila por elemento, con valores numéricos: campo, controles, movimiento, colisiones, puntos, vidas, niveles, final y victoria. Con referencia, indicar qué archivo manda si falta un detalle._

| Elemento | Comportamiento |
| -------- | -------------- |

### Cambios respecto a la referencia

_Solo con referencia. Incluye lo que pasa del DOM al HUD y las teclas que se eliminan._

### Aspecto

_Disposición dentro de 800×600 y color de cada elemento._

---

## Comportamiento del reproductor

_Solo lo propio de este juego: HUD, FIN, victoria y teclas interceptadas. Lo común se remite a SPEC 05._

## Leaderboard

_Cómo se obtiene la puntuación y por qué cumple las condiciones: entera, no negativa y mejor cuanto más alta. Pantallas donde aparece. Sin tablas ni vistas nuevas._

---

## Estructura de archivos

_Árbol con (nuevo) o (modificado) en cada archivo._

---

## Implementation plan

_Ver "Plan base"._

---

## Acceptance criteria

_Ver "Criterios comunes", más los de las reglas del juego._

---

## Decisions

_**Sí:** o **No:**, con el motivo. Incluye lo que el usuario descartó._

---

## Risks

| Riesgo | Mitigación |
| ------ | ---------- |

---

## Lo que **no** está en este spec

- <Resumen de lo que queda fuera.>

Cada uno, si llega, va en su propio spec.
```

---

## Plan base

Antes de los pasos, indicar qué guías de `node_modules/next/dist/docs/` hay que leer, si se toca código de Next.js, y que el aspecto se diseña con la skill `frontend-design`.

Cada paso deja la aplicación funcionando y termina con "Verificar:".

**Ficha existente**

1. **Motor.** Crear `engine.ts`, todavía sin usar. Dividir en varios pasos si el juego es grande: reglas, después dibujo.
2. **Reproductor.** Solo si hay que cambiar el contrato. Verificar que ASTEROIDES funciona igual.
3. **Juego en pantalla.** Añadir la entrada en `registry.ts` y comprobar una partida completa.
4. **Ficha.** Escribir y aplicar la migración. Va al final para que la web no anuncie algo que aún no existe.

**Juego nuevo**

1. **Motor**, igual que arriba.
2. **Reproductor**, solo si hace falta.
3. **Portada y registro.** Añadir la clase `cover-*`, si es nueva, y la entrada en `registry.ts`. La ruta todavía responde con la 404.
4. **Ficha.** Escribir y aplicar la migración. Comprobar la ficha, el ranking y una partida completa.

## Criterios comunes

- [ ] `npm run lint`, `npx tsc --noEmit` y `npm run build` terminan sin errores.
- [ ] La consola del navegador no muestra errores ni avisos de hidratación en `/juegos/<id>/jugar`.
- [ ] La partida empieza al abrir el reproductor, con <valores iniciales> en el HUD.
- [ ] <Teclas> controlan el juego y no desplazan la página.
- [ ] <Un criterio por cada regla con puntos, nivel, vida o final.>
- [ ] PAUSA congela todo el canvas. REANUDAR continúa sin saltos.
- [ ] Tras pulsar PAUSA y REANUDAR con el ratón, las teclas del juego no vuelven a activar el botón.
- [ ] FIN detiene la partida y abre el modal con la puntuación del HUD.
- [ ] <El final natural de la partida> abre el mismo modal.
- [ ] En el modal se pueden escribir las iniciales.
- [ ] JUGAR DE NUEVO empieza una partida con <valores iniciales>.
- [ ] Al salir y volver a entrar, empieza una partida nueva con velocidad normal.
- [ ] El canvas mantiene la proporción 4:3 y no desborda la pantalla CRT con anchos de 375 px y 1280 px.
- [ ] `/juegos` muestra <total> juegos y la ficha muestra los textos y controles nuevos.
- [ ] Sin partidas guardadas, la ficha y la pestaña del salón muestran "SIN PUNTUACIONES TODAVÍA", y la tarjeta muestra `—`.
- [ ] El archivo de la migración coincide en versión y nombre con `list_migrations`.
- [ ] ASTEROIDES y los juegos simulados se comportan igual que antes.
- [ ] Ninguna partida escribe en `localStorage` ni hace peticiones a Supabase.
- [ ] `package.json` no tiene dependencias nuevas.

## Comprobación del ranking con datos

Es opcional: las vistas ya se comprobaron en SPEC 06. Inclúyela solo si el usuario la pide o si el juego cambia algo del leaderboard.

Los datos de prueba van al proyecto remoto, así que el paso debe insertar usuarios, perfiles y puntuaciones identificables, borrarlos por su id al terminar y verificar que no queda ninguno. Nunca se borra una tabla completa: puede contener partidas reales.
