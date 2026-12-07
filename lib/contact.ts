import { z } from "zod";

// Keep validation compatible with production CSP without an eval capability probe.
z.config({ jitless: true });

// Treat all messages as plain text; strip markup and non-printing controls.
export function sanitize(value: string) {
  return value
    .replace(/<[^>]*>/g, "")
    .replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, "")
    .trim();
}
export const contactSchema = z.object({
  name: z
    .string()
    .max(100)
    .transform(sanitize)
    .pipe(
      z.string().min(2, "Enter at least 2 characters for your name.").max(100),
    ),
  email: z
    .string()
    .trim()
    .max(254)
    .email("Enter a valid email address.")
    .refine((value) => !/[\r\n]/.test(value), "Enter a valid email address."),
  message: z
    .string()
    .max(5000)
    .transform(sanitize)
    .pipe(
      z
        .string()
        .min(10, "Please write a message of at least 10 characters.")
        .max(5000),
    ),
  website: z.string().max(200).optional().default(""),
});
export type ContactInput = z.input<typeof contactSchema>;
