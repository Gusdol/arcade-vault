# SPEC 03 — Acerca de y contacto

> **Status:** implemented
> **Depends on:** SPEC 01, SPEC 02
> **Date:** 2026-12-22
> **Objective:** Agregar en `/acerca-de` la página de `references/templates/home-about/about.jsx` con un formulario de contacto que envía un correo real al equipo mediante Resend.

---

## Por qué existe este spec

El SPEC 02 dejó fuera la página "Acerca de" porque su formulario necesitaba decisiones propias. En la plantilla el formulario solo simula el éxito. Este spec porta la página y conecta el formulario a un envío real. También añade el enlace "Acerca de" a la Nav, que el SPEC 02 excluía; en ese punto manda este spec.

---

## Scope

**In:**

- Nueva página `/acerca-de` con las 3 partes de `about.jsx`, en este orden:
  1. Hero: eyebrow "▸ ACERCA DE", título "ACERCA DE ARCADE VAULT", misión y 3 tarjetas destacadas con icono pixel.
  2. Divisor decorativo con 24 píxeles animados.
  3. Contacto: eyebrow "▸ CONTACTO", título "CONTÁCTANOS", texto, 3 indicadores y formulario.
- Formulario con 3 campos: NOMBRE, CORREO ELECTRÓNICO y MENSAJE.
- Envío de un correo de texto plano al equipo, desde un Server Action con el SDK `resend`.
- Estados del formulario: edición, enviando, datos no válidos (sacudida), fallo de envío (línea de error) y éxito (terminal "VAULT-OS // TERMINAL").
- Enlace "Acerca de" (`/acerca-de`) en la Nav, después de "Salón de la Fama", en escritorio y en el panel móvil.
- Variables de entorno documentadas en `.env.example`.
- Estilos de la página portados a `app/globals.css`, dentro de `@layer components`.

**Out of scope (para specs futuros):**

- Protección contra spam: honeypot, límites de longitud, límite de envíos por IP y CAPTCHA.
- Correo de confirmación al visitante.
- Verificar un dominio propio en Resend.
- Mensajes de error por campo.
- Guardar los mensajes en una base de datos.
- Plantillas HTML de correo.
- Animación de aparición al hacer scroll (`.reveal`).
- Tests automatizados (no hay test runner).

---

## Data model

El Server Action vive en `app/acerca-de/actions.ts`, con `"use server"`.

```ts
export type ContactMessage = {
  name: string;
  email: string;
  message: string;
};

export type ContactResult =
  | { ok: true }
  | { ok: false; reason: "invalid" | "send-failed" };

export async function sendContactMessage(input: ContactMessage): Promise<ContactResult>;
```

La validación vive en `app/data/contact.ts` y la usan el formulario y el Server Action:

```ts
export function isValidContact(input: ContactMessage): boolean;
```

Reglas de validación:

- Cada campo debe ser un `string` y no estar vacío después de `trim()`.
- `email` debe tener la forma `texto@texto.texto`, sin espacios ni saltos de línea.
- El servidor valida siempre, aunque el formulario ya lo haya hecho.

Los tipos `ContactMessage` y `ContactResult` se declaran en `app/data/contact.ts`.

### Correo enviado

| Campo de Resend | Valor |
| --- | --- |
| `from` | `CONTACT_FROM_EMAIL` |
| `to` | `CONTACT_TO_EMAIL` |
| `replyTo` | correo del visitante |
| `subject` | `Nuevo mensaje de contacto — Arcade Vault` (fijo) |
| `text` | nombre, correo y mensaje, cada uno con su etiqueta |

### Variables de entorno

| Variable | Contenido | Valor en `.env.example` |
| --- | --- | --- |
| `RESEND_API_KEY` | Clave de la API de Resend | vacío |
| `CONTACT_TO_EMAIL` | Correo que recibe los mensajes | vacío |
| `CONTACT_FROM_EMAIL` | Remitente | `Arcade Vault <onboarding@resend.dev>` |

Ninguna variable lleva el prefijo `NEXT_PUBLIC_`. Los valores reales van en `.env.local`, que git ya ignora.

---

## Estados del formulario

| Estado | Comportamiento |
| --- | --- |
| Edición | 3 campos y botón "▶ ENVIAR MENSAJE". |
| Datos no válidos | El formulario se sacude 400 ms y no se llama al servidor. No hay mensaje. Se aplica igual a campos vacíos y a correos mal formados. |
| Enviando | El botón queda deshabilitado y muestra "ENVIANDO…". |
| Fallo de envío | Se conserva lo escrito. Sobre el botón aparece en rojo "[ERROR] NO SE PUDO ENVIAR. INTÉNTALO DE NUEVO.", con `role="alert"`. Desaparece al reenviar. |
| Éxito | La terminal sustituye a los campos y saluda con el nombre en mayúsculas. "ENVIAR OTRO MENSAJE" vuelve al formulario vacío. |

- El Server Action devuelve `send-failed` si falta una variable, si Resend devuelve `error` o si la llamada lanza una excepción.
- El formulario trata `invalid` del servidor como datos no válidos, y una excepción al llamar al Server Action como fallo de envío.
- La causa del fallo se registra con `console.error` solo en el servidor. No incluye la clave ni el contenido del mensaje.
- Al salir de la página después de un éxito, el formulario se reinicia. Un borrador sin enviar se conserva.

---

## Estructura de archivos

```
app/
  acerca-de/page.tsx            (nuevo: compone la página, exporta metadata)
  acerca-de/actions.ts          (nuevo: Server Action)
  data/contact.ts               (nuevo: tipos y validación)
  components/
    about-hero.tsx              (nuevo: hero, tarjetas e iconos SVG)
    about-divider.tsx           (nuevo)
    contact-section.tsx         (nuevo: textos, indicadores y formulario)
    contact-form.tsx            (nuevo, "use client")
    nav.tsx                     (modificado: 1 enlace)
  globals.css                   (modificado)
.env.example                    (nuevo)
.gitignore                      (modificado: excepción !.env.example)
package.json, package-lock.json (modificados: dependencia resend)
```

Solo `contact-form.tsx` es Client Component.

---

## Implementation plan

Antes de escribir código, leer en `node_modules/next/dist/docs/app/`: `guides/forms.md`, `guides/server-actions.md`, `guides/data-security.md`, `guides/environment-variables.md` y `guides/preserving-ui-state.md`. Cargar también la skill `frontend-design` (ver `CLAUDE.md`). El diseño ya está resuelto: la skill no autoriza a desviarse de la plantilla.

1. **Página y hero.** Crear `about-hero.tsx`, `about-divider.tsx` y `app/acerca-de/page.tsx`, con sus estilos. Verificar: `/acerca-de` muestra el título, 3 tarjetas y el divisor.
2. **Nav.** Añadir "Acerca de", activo solo en `/acerca-de`. Comprobar que la barra no se desborda entre 841px y 1280px. Si se desborda, ocultar primero `.coin-counter` en esos anchos; si no basta, subir el breakpoint de 840px del menú móvil. Verificar: el enlace funciona en escritorio y en el panel móvil.
3. **Formulario sin envío.** Crear `app/data/contact.ts`, `contact-section.tsx` y `contact-form.tsx`, con sus estilos. Montar la sección en la página. Crear `actions.ts` con validación y respuesta fija `send-failed`. Verificar: los datos no válidos sacuden el formulario; los datos válidos muestran la línea de error.
4. **Envío real.** Instalar `resend`, crear `.env.example`, añadir la excepción a `.gitignore` y completar `sendContactMessage`. El cliente de Resend se crea dentro de la función, no al cargar el módulo. Verificar: con `.env.local` completo, llega un correo y aparece la terminal de éxito.

Reglas para portar estilos en los pasos 1 a 3:

- Fuente: `references/templates/home-about/styles.css`, sección "ABOUT PAGE".
- No portar `.reveal` ni los `transitionDelay` en línea de las tarjetas.
- Conservar los `animationDelay` del divisor.
- `.term-body .caret` usa el keyframe `blink`, que ya existe.
- Para la entrada de la página se usa `animate-fade-in`, ya existente, en lugar de `.fade-in`.

---

## Acceptance criteria

- [ ] `npm run lint` termina sin errores.
- [ ] `npm run build` termina sin errores sin ninguna variable de entorno definida, y prerenderiza `/acerca-de`.
- [ ] La consola del navegador no muestra errores ni warnings de hydration en `/acerca-de`.
- [ ] `/acerca-de` muestra el hero con 3 tarjetas, el divisor y la sección de contacto, en ese orden.
- [ ] La Nav muestra "Acerca de" en escritorio y en el panel móvil, y está activo solo en `/acerca-de`.
- [ ] Enviar con un campo vacío o solo con espacios sacude el formulario y no hace ninguna petición de red.
- [ ] Enviar con el correo `kai@` sacude el formulario, sin aviso nativo del navegador.
- [ ] Durante el envío, el botón está deshabilitado y muestra "ENVIANDO…".
- [ ] Un envío válido entrega un correo en `CONTACT_TO_EMAIL` con el nombre, el correo y el mensaje.
- [ ] Responder a ese correo dirige la respuesta al correo del visitante.
- [ ] Tras el éxito aparece la terminal con "GRACIAS, <NOMBRE>." en mayúsculas.
- [ ] "ENVIAR OTRO MENSAJE" muestra el formulario vacío.
- [ ] Sin `RESEND_API_KEY`, un envío válido muestra la línea de error y conserva los 3 valores escritos.
- [ ] Llamar a `sendContactMessage` con datos no válidos devuelve `invalid` y no envía ningún correo.
- [ ] Tras un éxito, salir a otra página y volver muestra el formulario vacío.
- [ ] El JavaScript enviado al navegador no contiene `RESEND_API_KEY` ni su valor.
- [ ] `git status` muestra `.env.example` como archivo versionable y no muestra `.env.local`.
- [ ] Con anchos de 375px, 768px, 900px, 1024px y 1280px, `/acerca-de` no tiene scroll horizontal.
- [ ] `contact-form.tsx` es el único componente nuevo con `"use client"`.

---

## Decisions

- **Sí:** envío real con Resend. Es la opción con menos código.
- **No:** SMTP con Nodemailer. Exige gestionar host, usuario y contraseña.
- **No:** formulario solo visual. Un visitante creería que su mensaje llegó.
- **Sí:** ruta `/acerca-de`. Coincide con el enlace y con el idioma de `/juegos` y `/salon`.
- **No:** `/about` ni una página `/contacto` aparte. La plantilla une ambas partes.
- **Sí:** solo sacudida ante datos no válidos. Elección del usuario, fiel a la plantilla.
- **No:** mensajes bajo cada campo. Se propuso por claridad y accesibilidad, y se descartó.
- **Sí:** `noValidate`. Los campos vacíos y los correos mal formados se comportan igual.
- **Sí:** línea de error si falla el envío. La plantilla no contempla ese caso.
- **No:** protección contra spam. Se propuso un honeypot con límites de longitud y se descartó.
- **Sí:** un solo correo, dirigido al equipo, con `replyTo` del visitante.
- **No:** confirmación al visitante. Requiere dominio verificado y permitiría enviar correos a terceros.
- **Sí:** direcciones en variables de entorno. Cambiar de remitente no exige tocar código.
- **Sí:** asunto fijo. Los datos del visitante no llegan a esa cabecera.
- **Sí:** texto plano. Evita escapar HTML escrito por el visitante.
- **Sí:** botón deshabilitado con "ENVIANDO…". Evita envíos dobles; la plantilla no tiene espera real.
- **Sí:** validación manual compartida. Tres campos no justifican añadir Zod.
- **Sí:** contenido siempre visible, sin `.reveal`, igual que en el SPEC 02.

---

## Risks

| Riesgo | Mitigación |
| --- | --- |
| Sin protección contra spam, un bot puede agotar la cuota de Resend y llenar el buzón. | Aceptado por el usuario. Añadir protección en otro spec antes de publicar el sitio. |
| `onboarding@resend.dev` es solo para pruebas. | Verificar un dominio y cambiar `CONTACT_FROM_EMAIL` antes de publicar. |
| Con `prefers-reduced-motion`, `globals.css` anula la sacudida y no queda ninguna señal de error. | Marcar los campos con error con `aria-invalid` y mover el foco al primero. No añade texto visible. |
| La página promete "RESPUESTA EN 24-48H". | Texto literal de la plantilla. Confirmar que el equipo puede cumplirlo antes de publicar. |
| Cuatro enlaces pueden desbordar la Nav en anchos intermedios. | Comprobación y solución definidas en el paso 2. |
| Colisión con clases existentes en `globals.css`. | Buscar cada clase antes de portarla y no redefinir las que ya existan. |

---

## Lo que **no** está en este spec

- Protección contra spam.
- Confirmación por correo al visitante.
- Dominio propio en Resend.
- Mensajes de error por campo.
- Almacenamiento de los mensajes.

Cada uno, si llega, va en su propio spec.
