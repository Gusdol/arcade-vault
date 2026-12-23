"use server";

import { Resend } from "resend";
import { isValidContact, type ContactMessage, type ContactResult } from "@/app/data/contact";

const SUBJECT = "Nuevo mensaje de contacto — Arcade Vault";

export async function sendContactMessage(input: ContactMessage): Promise<ContactResult> {
  if (!isValidContact(input)) return { ok: false, reason: "invalid" };

  const { RESEND_API_KEY, CONTACT_TO_EMAIL, CONTACT_FROM_EMAIL } = process.env;
  if (!RESEND_API_KEY || !CONTACT_TO_EMAIL || !CONTACT_FROM_EMAIL) {
    console.error(
      "[contact] Missing RESEND_API_KEY, CONTACT_TO_EMAIL or CONTACT_FROM_EMAIL; message not sent",
    );
    return { ok: false, reason: "send-failed" };
  }

  const name = input.name.trim();
  const email = input.email.trim();
  const message = input.message.trim();

  try {
    const { error } = await new Resend(RESEND_API_KEY).emails.send({
      from: CONTACT_FROM_EMAIL,
      to: CONTACT_TO_EMAIL,
      replyTo: email,
      subject: SUBJECT,
      text: `Nombre: ${name}\nCorreo: ${email}\n\nMensaje:\n${message}`,
    });
    if (!error) return { ok: true };
    // Only the code and status: error.message can quote the API key or the visitor's data
    console.error("[contact] Resend rejected the message:", error.name, error.statusCode);
  } catch (error) {
    console.error("[contact] Sending failed:", error instanceof Error ? error.name : "unknown error");
  }
  return { ok: false, reason: "send-failed" };
}
