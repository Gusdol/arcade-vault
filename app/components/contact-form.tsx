"use client";

import { useId, useLayoutEffect, useState, useTransition, type SubmitEvent } from "react";
import { sendContactMessage } from "@/app/acerca-de/actions";
import { getInvalidFields, type ContactMessage, type ContactResult } from "@/app/data/contact";

const EMPTY: ContactMessage = { name: "", email: "", message: "" };
const SHAKE_MS = 400;

export function ContactForm() {
  const id = useId();
  const [form, setForm] = useState(EMPTY);
  const [invalid, setInvalid] = useState<(keyof ContactMessage)[]>([]);
  const [shake, setShake] = useState(false);
  const [failed, setFailed] = useState(false);
  const [sentName, setSentName] = useState<string | null>(null);
  const [sending, startSending] = useTransition();

  // With cacheComponents, Next keeps this route mounted (hidden) after navigating away.
  // Drop the success terminal on hide; the fields are already empty by then, and an unsent draft stays.
  useLayoutEffect(() => {
    return () => setSentName(null);
  }, []);

  const update = (field: keyof ContactMessage, value: string) => {
    setForm((current) => ({ ...current, [field]: value }));
    setInvalid((current) => current.filter((name) => name !== field));
  };

  const reject = (formElement: HTMLFormElement, fields: (keyof ContactMessage)[]) => {
    setInvalid(fields);
    setShake(true);
    setTimeout(() => setShake(false), SHAKE_MS);
    // With reduced motion the shake is disabled, so focus is the remaining signal
    const first = fields[0] && formElement.elements.namedItem(fields[0]);
    if (first instanceof HTMLElement) first.focus();
  };

  const submit = (e: SubmitEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (sending) return;

    const formElement = e.currentTarget;
    setFailed(false);

    const invalidFields = getInvalidFields(form);
    if (invalidFields.length > 0) {
      reject(formElement, invalidFields);
      return;
    }

    startSending(async () => {
      let result: ContactResult;
      try {
        result = await sendContactMessage(form);
      } catch {
        result = { ok: false, reason: "send-failed" };
      }

      if (result.ok) {
        setSentName(form.name.trim());
        setForm(EMPTY);
      } else if (result.reason === "invalid") {
        reject(formElement, getInvalidFields(form));
      } else {
        setFailed(true);
      }
    });
  };

  return (
    <form className={`contact-form${shake ? " shake" : ""}`} onSubmit={submit} noValidate>
      {sentName === null ? (
        <>
          <div className="field">
            <label htmlFor={`${id}-name`}>NOMBRE</label>
            <input
              id={`${id}-name`}
              name="name"
              value={form.name}
              onChange={(e) => update("name", e.target.value)}
              placeholder="px_kai"
              autoComplete="name"
              aria-invalid={invalid.includes("name")}
            />
          </div>
          <div className="field">
            <label htmlFor={`${id}-email`}>CORREO ELECTRÓNICO</label>
            <input
              id={`${id}-email`}
              name="email"
              type="email"
              value={form.email}
              onChange={(e) => update("email", e.target.value)}
              placeholder="jugador@vault.gg"
              autoComplete="email"
              aria-invalid={invalid.includes("email")}
            />
          </div>
          <div className="field">
            <label htmlFor={`${id}-message`}>MENSAJE</label>
            <textarea
              id={`${id}-message`}
              name="message"
              rows={5}
              value={form.message}
              onChange={(e) => update("message", e.target.value)}
              placeholder="Cuéntanos qué tienes en mente…"
              aria-invalid={invalid.includes("message")}
            />
          </div>
          {failed && (
            <p className="contact-error" role="alert">
              [ERROR] NO SE PUDO ENVIAR. INTÉNTALO DE NUEVO.
            </p>
          )}
          <button className="btn xl press w-full" type="submit" disabled={sending}>
            {sending ? "ENVIANDO…" : "▶  ENVIAR MENSAJE"}
          </button>
        </>
      ) : (
        <div className="terminal-success">
          <div className="term-bar">
            <span className="dot r" /><span className="dot y" /><span className="dot g" />
            <span className="term-title">VAULT-OS // TERMINAL</span>
          </div>
          <div className="term-body">
            <div className="line"><span className="prompt">vault@arcade:~$</span> ./send_message --to=team</div>
            <div className="line dim">[OK] Conectando con servidor…</div>
            <div className="line dim">[OK] Validando contenido…</div>
            <div className="line dim">[OK] Transmitiendo paquete…</div>
            <div className="line success" role="status">
              {`> MENSAJE RECIBIDO. TE RESPONDEREMOS PRONTO. GRACIAS, ${sentName.toUpperCase()}.`}
              <span className="caret" aria-hidden="true">_</span>
            </div>
            <button className="btn ghost mt-[18px]" type="button" onClick={() => setSentName(null)}>
              ENVIAR OTRO MENSAJE
            </button>
          </div>
        </div>
      )}
    </form>
  );
}
