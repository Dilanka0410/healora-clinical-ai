import emailjs from '@emailjs/browser';

export const OTP_EXPIRY_MS = 5 * 60 * 1000;

function readEnv(value) {
  return (value || '').trim().replace(/^['"]|['"]$/g, '');
}

const EMAILJS_SERVICE_ID = readEnv(import.meta.env.VITE_EMAILJS_SERVICE_ID);
const EMAILJS_TEMPLATE_ID = readEnv(import.meta.env.VITE_EMAILJS_TEMPLATE_ID);
const EMAILJS_PUBLIC_KEY = readEnv(import.meta.env.VITE_EMAILJS_PUBLIC_KEY);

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
    console.error('[EmailJS OTP Config Error]', {
      hasServiceId: Boolean(EMAILJS_SERVICE_ID),
      hasTemplateId: Boolean(EMAILJS_TEMPLATE_ID),
      hasPublicKey: Boolean(EMAILJS_PUBLIC_KEY),
    });
    throw new Error(
      'Email OTP service is not configured. Please set VITE_EMAILJS_SERVICE_ID, VITE_EMAILJS_TEMPLATE_ID, and VITE_EMAILJS_PUBLIC_KEY.'
    );
  }

  const generatedOtp = generateOtpCode();
  const expiresAt = Date.now() + OTP_EXPIRY_MS;

  try {
    await emailjs.send(
      EMAILJS_SERVICE_ID,
      EMAILJS_TEMPLATE_ID,
      {
        to_email: cleanEmail,
        email: cleanEmail,
        user_email: cleanEmail,
        to_name: cleanEmail.split('@')[0],
        otp_code: generatedOtp,
        passcode: generatedOtp,
        otp: generatedOtp,
        code: generatedOtp,
        time: '5 minutes',
      },
      { publicKey: EMAILJS_PUBLIC_KEY }
    );
  } catch (err) {
    const detail = err?.text || err?.message || (typeof err === 'string' ? err : 'EmailJS request failed');
    const status = err?.status ? ` (HTTP ${err.status})` : '';
    console.error('[EmailJS OTP Error]', {
      status: err?.status ?? null,
      text: err?.text ?? null,
      serviceId: EMAILJS_SERVICE_ID,
      templateId: EMAILJS_TEMPLATE_ID,
      recipient: cleanEmail,
      error: err,
    });
    throw new Error(`Unable to send verification email${status}: ${detail}`);
  }

  return {
    email: cleanEmail,
    otpCode: generatedOtp,
    expiresAt,
  };
}
