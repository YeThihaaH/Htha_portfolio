"use client";
import { useState, type FormEvent } from "react";
import { contactSchema } from "@/lib/contact";
import { Icon } from "./Icon";

type Fields = Partial<Record<"name" | "email" | "message", string>>;
export function ContactForm() {
  const [errors, setErrors] = useState<Fields>({});
  const [status, setStatus] = useState("");
  const [pending, setPending] = useState(false);
  const [sent, setSent] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    setStatus("");
    setSent(false);
    const data = Object.fromEntries(new FormData(form));
    const parsed = contactSchema.safeParse(data);
    if (!parsed.success) {
      const fields = parsed.error.flatten().fieldErrors;
      setErrors({
        name: fields.name?.[0],
        email: fields.email?.[0],
        message: fields.message?.[0],
      });
      const first = (["name", "email", "message"] as const).find(
        (key) => fields[key]?.length,
      );
      if (first) (form.elements.namedItem(first) as HTMLElement)?.focus();
      return;
    }
    setErrors({});
    setPending(true);
    try {
      const result = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(parsed.data),
      });
      const body = await result.json();
      if (result.ok && body.ok) {
        setStatus(
          "Your message has been sent. Thank you for getting in touch.",
        );
        setSent(true);
        form.reset();
      } else
        setStatus(
          body.error || "Something went wrong. Please email me directly.",
        );
    } catch {
      setStatus(
        "Could not connect. Please check your connection or email me directly.",
      );
    } finally {
      setPending(false);
    }
  }
  return (
    <form
      className="contact-form"
      onSubmit={submit}
      noValidate
      aria-busy={pending}
    >
      <h2>Send a message</h2>
      <div className="honeypot" aria-hidden="true">
        <label htmlFor="website">Leave this empty</label>
        <input id="website" name="website" autoComplete="off" tabIndex={-1} />
      </div>
      {(
        [
          {
            key: "name",
            label: "Your name",
            type: "text",
            autoComplete: "name",
            max: 100,
          },
          {
            key: "email",
            label: "Email address",
            type: "email",
            autoComplete: "email",
            max: 254,
          },
        ] as const
      ).map((f) => (
        <div className="form-field" key={f.key}>
          <label htmlFor={f.key}>
            {f.label} <span aria-hidden="true">*</span>
          </label>
          <input
            id={f.key}
            name={f.key}
            type={f.type}
            autoComplete={f.autoComplete}
            required
            maxLength={f.max}
            aria-invalid={!!errors[f.key]}
            aria-describedby={errors[f.key] ? `${f.key}-error` : undefined}
          />
          {errors[f.key] && (
            <p className="field-error" id={`${f.key}-error`}>
              {errors[f.key]}
            </p>
          )}
        </div>
      ))}
      <div className="form-field">
        <label htmlFor="message">
          Your message <span aria-hidden="true">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          required
          minLength={10}
          maxLength={5000}
          rows={5}
          aria-invalid={!!errors.message}
          aria-describedby={errors.message ? "message-error" : undefined}
        />
        {errors.message && (
          <p className="field-error" id="message-error">
            {errors.message}
          </p>
        )}
      </div>
      <div role="status" aria-live="polite" className="form-status">
        {status}
      </div>
      <button
        type="submit"
        className="button button-primary"
        disabled={pending}
      >
        {pending ? "Sending…" : sent ? "Send another message" : "Send message"}
        <Icon />
      </button>
      <p className="form-note">
        All fields are required. Your details are used only to respond to this
        message.
      </p>
    </form>
  );
}
