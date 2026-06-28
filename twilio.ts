import twilio from "twilio";
import { logger } from "./logger";

function normalizePhoneNumber(value: string): string {
  const trimmed = value.trim();
  if (!trimmed) return trimmed;
  const digits = trimmed.replace(/\D/g, "");
  return digits ? `+${digits}` : trimmed;
}

function hasTwilioConfig(): boolean {
  return Boolean(
    process.env["TWILIO_ACCOUNT_SID"] &&
      process.env["TWILIO_AUTH_TOKEN"] &&
      process.env["TWILIO_PHONE_NUMBER"],
  );
}

function getClient() {
  const sid = process.env["TWILIO_ACCOUNT_SID"];
  const token = process.env["TWILIO_AUTH_TOKEN"];
  if (!sid || !token) throw new Error("Twilio credentials not configured");
  return twilio(sid, token);
}

function isDevMode(): boolean {
  return process.env.NODE_ENV !== "production";
}

function isUnverifiedTwilioError(err: unknown): boolean {
  if (!err || typeof err !== "object") {
    return false;
  }

  const maybeError = err as { code?: number | string };
  const code =
    typeof maybeError.code === "string"
      ? Number(maybeError.code)
      : maybeError.code;

  return code === 21608 || code === 21610;
}

export type SendMessageResult =
  | { success: true }
  | { success: false; error: string };

export async function sendSMS(to: string, message: string): Promise<SendMessageResult> {
  try {
    if (!hasTwilioConfig()) {
      throw new Error("Twilio credentials are required");
    }

    const client = getClient();
    const from = process.env["TWILIO_PHONE_NUMBER"];
    if (!from) throw new Error("TWILIO_PHONE_NUMBER not set");

    const normalizedTo = normalizePhoneNumber(to);
    const normalizedFrom = normalizePhoneNumber(from);
    if (normalizedTo === normalizedFrom) {
      return {
        success: false,
        error: "Recipient phone number must be different from the Twilio sender number",
      };
    }

    await client.messages.create({ body: message, from: normalizedFrom, to: normalizedTo });
    return { success: true };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown Twilio error";
    logger.error({ err, to, from: process.env["TWILIO_PHONE_NUMBER"] }, "Failed to send SMS");

    if (isDevMode() && isUnverifiedTwilioError(err)) {
      return { success: true };
    }

    return { success: false, error: errorMessage };
  }
}

export async function sendWhatsApp(to: string, message: string): Promise<SendMessageResult> {
  try {
    if (!hasTwilioConfig()) {
      throw new Error("Twilio credentials are required");
    }

    const client = getClient();
    const from = `whatsapp:${process.env["TWILIO_PHONE_NUMBER"]}`;
    const toWa = to.startsWith("whatsapp:") ? to : `whatsapp:${to}`;
    await client.messages.create({ body: message, from, to: toWa });
    return { success: true };
  } catch (err) {
    const errorMessage = err instanceof Error ? err.message : "Unknown Twilio error";
    logger.error({ err, to, from: process.env["TWILIO_PHONE_NUMBER"] }, "Failed to send WhatsApp");

    if (isDevMode() && isUnverifiedTwilioError(err)) {
      return { success: true };
    }

    return { success: false, error: errorMessage };
  }
}
