import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";
import { contactSchema } from "@/lib/contact";
import { contactRateLimit } from "@/lib/rate-limit";

export const runtime = "nodejs";
const response = (
  body: object,
  status: number,
  headers: Record<string, string> = {},
) =>
  NextResponse.json(body, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
const maxBytes = 20000;
async function boundedBody(request: NextRequest) {
  if (Number(request.headers.get("content-length") || 0) > maxBytes)
    throw new Error("TOO_LARGE");
  const reader = request.body?.getReader();
  if (!reader) return "";
  const decoder = new TextDecoder();
  let bytes = 0,
    text = "";
  while (true) {
    const { done, value } = await reader.read();
    if (done) break;
    bytes += value.byteLength;
    if (bytes > maxBytes) {
      await reader.cancel();
      throw new Error("TOO_LARGE");
    }
    text += decoder.decode(value, { stream: true });
  }
  return text + decoder.decode();
}
export async function POST(request: NextRequest) {
  const origin = request.headers.get("origin");
  const expected = process.env.NEXT_PUBLIC_SITE_URL
    ? new URL(process.env.NEXT_PUBLIC_SITE_URL).origin
    : request.nextUrl.origin;
  if (origin && origin !== expected)
    return response({ error: "This request is not allowed." }, 403);
  if (!request.headers.get("content-type")?.includes("application/json"))
    return response({ error: "Send the form as JSON." }, 415);
  // Vercel overwrites this header. Other hosts share a conservative fallback bucket.
  const key =
    process.env.VERCEL === "1"
      ? request.headers.get("x-vercel-forwarded-for") || "unknown"
      : "shared";
  const limit = contactRateLimit(key);
  if (!limit.allowed)
    return response(
      {
        error:
          "Too many messages. Please try again later or email me directly.",
      },
      429,
      { "Retry-After": String(limit.retryAfter) },
    );
  let input: unknown;
  try {
    input = JSON.parse(await boundedBody(request));
  } catch (error) {
    return response(
      {
        error:
          error instanceof Error && error.message === "TOO_LARGE"
            ? "Message is too large."
            : "Invalid request body.",
      },
      error instanceof Error && error.message === "TOO_LARGE" ? 413 : 400,
    );
  }
  const parsed = contactSchema.safeParse(input);
  if (!parsed.success)
    return response(
      {
        error: "Please check your name, email, and message.",
        fields: parsed.error.flatten().fieldErrors,
      },
      400,
    );
  if (parsed.data.website) return response({ ok: true }, 200);
  if (
    !process.env.RESEND_API_KEY ||
    !process.env.CONTACT_FROM ||
    !process.env.CONTACT_TO
  )
    return response(
      {
        error:
          "The contact form is not configured yet. Please use either email address shown on this page.",
      },
      503,
    );
  const { name, email, message } = parsed.data;
  try {
    const { error } = await new Resend(process.env.RESEND_API_KEY).emails.send({
      from: process.env.CONTACT_FROM,
      to: process.env.CONTACT_TO,
      replyTo: email,
      subject: "New portfolio contact",
      text: `Name: ${name}\nEmail: ${email}\n\n${message}`,
    });
    if (error)
      return response(
        {
          error:
            "Your message could not be delivered. Please try again or email me directly.",
        },
        502,
      );
    return response({ ok: true }, 200);
  } catch {
    return response(
      {
        error:
          "The mail service is unavailable. Please try again or email me directly.",
      },
      502,
    );
  }
}
