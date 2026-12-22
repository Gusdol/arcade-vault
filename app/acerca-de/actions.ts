"use server";

import { isValidContact, type ContactMessage, type ContactResult } from "@/app/data/contact";

export async function sendContactMessage(input: ContactMessage): Promise<ContactResult> {
  if (!isValidContact(input)) return { ok: false, reason: "invalid" };

  // SPEC 03, step 4 replaces this fixed answer with the real delivery
  return { ok: false, reason: "send-failed" };
}
