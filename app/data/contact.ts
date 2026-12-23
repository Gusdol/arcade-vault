export type ContactMessage = {
  name: string;
  email: string;
  message: string;
};

export type ContactResult =
  | { ok: true }
  | { ok: false; reason: "invalid" | "send-failed" };

const FIELDS = ["name", "email", "message"] as const;

// Each domain label excludes the dot, so matching stays linear on hostile input
const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+(\.[^\s@.]+)+$/;

/** Fields that fail validation, in form order. Accepts any runtime value: the server receives untrusted input. */
export function getInvalidFields(input: ContactMessage): (keyof ContactMessage)[] {
  return FIELDS.filter((field) => {
    const value: unknown = input?.[field];
    if (typeof value !== "string" || value.trim() === "") return true;
    return field === "email" && !EMAIL_PATTERN.test(value.trim());
  });
}

export function isValidContact(input: ContactMessage): boolean {
  return getInvalidFields(input).length === 0;
}
