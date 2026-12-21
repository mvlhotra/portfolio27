export const limits = { name: 100, email: 254, message: 5000 };
export const fields = ["name", "email", "message"] as const;
export type Field = (typeof fields)[number];
export type Contact = Record<Field, string>;
export type FieldError = "required" | "invalid" | "too_long";
export type Errors = Partial<Record<Field, FieldError>>;

export function singleLine(value: string) {
  return value.replace(/[\r\n]/g, "").trim();
}

// One mailbox only, with a dotted domain, suitable for Reply-To.
const mailbox = /^[a-z0-9!#$%&'*+/=?^_`{|}~.-]+@[a-z0-9-]+(?:\.[a-z0-9-]+)*\.[a-z]{2,}$/i;

export function validate(field: Field, value: string): FieldError | undefined {
  if (!value) return "required";
  if (value.length > limits[field]) return "too_long";
  if (field === "email" && (!mailbox.test(value) || /^\.|\.\.|\.@|@-|\.-|-\./.test(value))) {
    return "invalid";
  }
}

export function parseContact(input: Record<string, unknown>) {
  const data: Contact = { name: "", email: "", message: "" };
  const errors: Errors = {};
  for (const field of fields) {
    const raw = input[field];
    if (typeof raw !== "string") {
      errors[field] = raw == null ? "required" : "invalid";
      continue;
    }
    data[field] = field === "name" ? singleLine(raw) : raw.trim();
    const error =
      field === "email" && data[field] && /[\r\n]/.test(raw)
        ? "invalid"
        : validate(field, data[field]);
    if (error) errors[field] = error;
  }
  return { data, errors };
}
