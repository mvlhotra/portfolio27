"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { messages } from "@/lib/contact/messages";
import {
  fields, limits, parseContact, validate,
  type Errors, type Field,
} from "@/lib/contact/validation";

type State =
  | { phase: "empty" | "again" | "sending" | "failed" | "limited" }
  | { phase: "errors"; errors: Errors; focus: boolean }
  | { phase: "sent"; firstName: string; email: string };

function fieldErrors(value: unknown): Errors | null {
  if (!value || typeof value !== "object") return null;
  const errors: Errors = {};
  for (const field of fields) {
    const code = (value as Record<string, unknown>)[field];
    if (code === "required" || code === "invalid" || code === "too_long") {
      errors[field] = code;
    }
  }
  return Object.keys(errors).length ? errors : null;
}

function Failure({ limited }: { limited: boolean }) {
  const linkedIn = <a className="link" href="https://linkedin.com/in/mvlhotra">LinkedIn</a>;
  return (
    <>
      <p className="h3">{messages.failed}</p>
      {limited ? (
        <p>
          {messages.limited} Nothing is lost: it is still in the form above.
          Wait a few minutes, then press Send message again, or message me on {linkedIn}.
        </p>
      ) : (
        <p>
          Nothing is lost: it is still in the form above. Wait a minute, then press
          Send message again. If it fails twice, message me on {linkedIn} instead.
        </p>
      )}
    </>
  );
}

export default function ContactForm() {
  const [state, setState] = useState<State>({ phase: "empty" });
  const form = useRef<HTMLFormElement>(null);
  const notice = useRef<HTMLDivElement>(null);
  const pending = useRef(false);
  const busy = state.phase === "sending";

  useEffect(() => {
    if (state.phase === "errors" && state.focus) {
      form.current?.querySelector<HTMLElement>('[aria-invalid="true"]')?.focus();
    } else if (state.phase === "again") {
      form.current?.querySelector<HTMLInputElement>('[name="name"]')?.focus();
    } else if (state.phase === "failed" || state.phase === "limited" || state.phase === "sent") {
      notice.current?.focus();
    }
  }, [state]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending.current) return;
    const target = event.currentTarget;
    const input = Object.fromEntries(new FormData(target));
    const { data, errors } = parseContact(input);
    if (Object.keys(errors).length) {
      setState({ phase: "errors", errors, focus: true });
      return;
    }

    pending.current = true;
    setState({ phase: "sending" });
    const controller = new AbortController();
    const timer = window.setTimeout(() => controller.abort(), 15_000);
    try {
      const response = await fetch(target.action, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...data, website: input.website }),
        signal: controller.signal,
      });
      if (response.status === 429) {
        setState({ phase: "limited" });
        return;
      }
      const body = await response.json();
      const issues = response.status === 400 && fieldErrors(body?.errors);
      if (issues) {
        setState({ phase: "errors", errors: issues, focus: true });
      } else if (response.status === 200 && body?.ok === true) {
        setState({ phase: "sent", firstName: data.name.split(/\s/)[0], email: data.email });
      } else {
        setState({ phase: "failed" });
      }
    } catch {
      setState({ phase: "failed" });
    } finally {
      window.clearTimeout(timer);
      pending.current = false;
    }
  }

  if (state.phase === "sent") {
    return (
      <div className="contact-sent" role="status" tabIndex={-1} ref={notice}>
        <p className="h2">{messages.sent}</p>
        <p>Thanks, {state.firstName}. I&apos;ll reply to {state.email}.</p>
        <a className="link" href="/contact" onClick={(event) => {
          event.preventDefault();
          setState({ phase: "again" });
        }}>
          Send another message
        </a>
      </div>
    );
  }

  function field(name: Field) {
    const error = state.phase === "errors" && state.errors[name];
    return {
      name,
      id: `f-${name}`,
      maxLength: limits[name],
      readOnly: busy,
      "aria-invalid": error ? true : undefined,
      "aria-describedby": error ? `e-${name}` : undefined,
      onChange(event: FormEvent<HTMLInputElement | HTMLTextAreaElement>) {
        if (state.phase !== "errors") return;
        const code = validate(name, event.currentTarget.value.trim());
        setState({ phase: "errors", errors: { ...state.errors, [name]: code }, focus: false });
      },
    };
  }

  function error(name: Field) {
    const code = state.phase === "errors" && state.errors[name];
    if (!code) return null;
    return (
      <p className="small" id={`e-${name}`}>
        {name === "message" && code === "too_long" ? messages.long : messages[name]}
      </p>
    );
  }

  return (
    <form className="contact-form rv" method="post" action="/api/contact"
      noValidate aria-busy={busy} ref={form} onSubmit={submit}>
      <div className="contact-field">
        <label htmlFor="f-name">Name</label>
        <input {...field("name")} type="text" autoComplete="name" />
        {error("name")}
      </div>
      <div className="contact-field">
        <label htmlFor="f-email">Email</label>
        <input {...field("email")} type="email" autoComplete="email" inputMode="email" spellCheck={false} />
        {error("email")}
      </div>
      <div className="contact-field">
        <label htmlFor="f-message">Message</label>
        <textarea {...field("message")} rows={6} />
        {error("message")}
      </div>
      <div className="vh contact-trap" aria-hidden="true">
        <label htmlFor="f-website">Leave this empty</label>
        <input id="f-website" name="website" type="text" tabIndex={-1} autoComplete="off" readOnly={busy} />
      </div>
      {(state.phase === "limited" || state.phase === "failed") && (
        <div className="contact-failure" role="alert" tabIndex={-1} ref={notice}>
          <Failure limited={state.phase === "limited"} />
        </div>
      )}
      <button type="submit" className="btn btn-primary" aria-disabled={busy || undefined}>
        {busy ? "Sending…" : "Send message"}
      </button>
    </form>
  );
}
