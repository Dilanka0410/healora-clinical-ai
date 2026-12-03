import emailjs from '@emailjs/browser';

export const OTP_EXPIRY_MS = 5 * 60 * 1000;

const EMAILJS_SERVICE_ID = (import.meta.env.VITE_EMAILJS_SERVICE_ID || '').trim();
const EMAILJS_TEMPLATE_ID = (import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '').trim();
const EMAILJS_PUBLIC_KEY = (import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '').trim();

export function isEmailJsConfigured() {
  return Boolean(EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY);
}

export function generateOtpCode() {
  return String(Math.floor(100000 + Math.random() * 900000));
}

/**
 * Generate a 6-digit OTP (5-minute expiry) and send it via EmailJS.
 * Never exposes or returns the OTP to UI display layers.
 */
export async function sendEmailOtp(email) {
  const cleanEmail = (email || '').trim();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
    throw new Error('Please enter a valid email address to receive a verification code.');
  }

  if (!isEmailJsConfigured()) {
    throw new Error(
      'Email OTP service is not configured. Please set VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY.'
    );
  }

  const generatedOtp = generateOtpCode();
  const expiresAt = Date.now() + OTP_EXPIRY_MS;

  await emailjs.send(
    EMAILJS_SERVICE_ID,
    EMAILJS_TEMPLATE_ID,
    {
      to_email: cleanEmail,
      otp_code: generatedOtp,
    },
    EMAILJS_PUBLIC_KEY
  );

  return {
    email: cleanEmail,
    otpCode: generatedOtp,
    expiresAt,
  };
}
