import crypto from "crypto";

const OTP_TTL_MINUTES = 10;

export function generateOtp(): string {
  return String(crypto.randomInt(100000, 999999));
}

export function otpExpiry(): Date {
  const d = new Date();
  d.setMinutes(d.getMinutes() + OTP_TTL_MINUTES);
  return d;
}

export function isOtpValid(storedOtp: string | null | undefined, storedExpiry: Date | null | undefined, candidate: string): boolean {
  if (!storedOtp || !storedExpiry) return false;
  if (new Date() > storedExpiry) return false;
  return storedOtp === candidate;
}
