const nodemailer = require('nodemailer');

const isBrevoConfigured = () => Boolean(process.env.BREVO_API_KEY);
const isWebhookConfigured = () => Boolean(process.env.EMAIL_WEBHOOK_URL);
const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const createTransporter = () => {
  const port = Number(process.env.SMTP_PORT) || 587;
  return nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port,
    secure: port === 465,
    connectionTimeout: 6000,
    greetingTimeout: 6000,
    socketTimeout: 8000,
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  });
};

const parseFromHeader = () => {
  const raw = process.env.EMAIL_FROM || process.env.SMTP_USER || 'EventSphere <no-reply@eventsphere.com>';
  const match = raw.match(/^(.*)<([^>]+)>$/);
  if (match) {
    return { name: match[1].trim() || 'EventSphere', email: match[2].trim() };
  }
  return { name: 'EventSphere', email: raw.trim() };
};

/**
 * Unified email sender:
 * 1. Brevo HTTPS API (port 443 - works on Render Free tier)
 * 2. Google Apps Script Webhook (port 443 - works on Render Free tier)
 * 3. Nodemailer SMTP (works locally or on hosts allowing outbound SMTP)
 */
const deliverEmail = async ({ to, subject, html }) => {
  if (isBrevoConfigured()) {
    const sender = parseFromHeader();
    const res = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'api-key': process.env.BREVO_API_KEY.trim(),
        'Content-Type': 'application/json',
        Accept: 'application/json',
      },
      body: JSON.stringify({
        sender,
        to: [{ email: to }],
        subject,
        htmlContent: html,
      }),
      signal: AbortSignal.timeout(10000),
    });
    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Brevo API error (${res.status}): ${errBody}`);
    }
    return { sent: true, mode: 'brevo' };
  }

  if (isWebhookConfigured()) {
    const res = await fetch(process.env.EMAIL_WEBHOOK_URL.trim(), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        secret: process.env.EMAIL_WEBHOOK_SECRET || '',
        to,
        subject,
        html,
      }),
      signal: AbortSignal.timeout(12000),
    });
    if (!res.ok) {
      const errBody = await res.text();
      throw new Error(`Email webhook error (${res.status}): ${errBody}`);
    }
    const json = await res.json().catch(() => ({}));
    if (json.ok === false) {
      throw new Error(json.error || 'Email webhook rejected request');
    }
    return { sent: true, mode: 'webhook' };
  }

  if (!isSmtpConfigured()) {
    console.log(`[Email Demo Mode] To: ${to} | Subject: ${subject}`);
    return { sent: false, mode: 'demo' };
  }

  const transporter = createTransporter();
  await transporter.sendMail({
    from: process.env.EMAIL_FROM || process.env.SMTP_USER,
    to,
    subject,
    html,
  });
  return { sent: true, mode: 'smtp' };
};

const sendOtpEmail = async ({ to, name, otp, purpose }) => {
  const actionLabel = purpose === 'register' ? 'Complete Your Registration' : 'Verify Your Sign-In';
  return deliverEmail({
    to,
    subject: `${otp} is your EventSphere verification code`,
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 540px; margin: auto; padding: 28px; background: #f6f4f2; border: 1px solid #e5d9bf; border-radius: 16px; color: #232323;">
        <p style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #da352b; font-weight: bold; margin: 0 0 8px;">EventSphere Security</p>
        <h2 style="margin: 0 0 12px; color: #232323;">${actionLabel}</h2>
        <p style="font-size: 14px; line-height: 1.6;">Hi ${name || 'there'},</p>
        <p style="font-size: 14px; line-height: 1.6;">Use the 6-digit verification code below to authorize your EventSphere account. This code expires in <strong>10 minutes</strong>.</p>
        <div style="background: #0e0805; color: #f2d9a1; font-size: 32px; font-weight: bold; letter-spacing: 8px; text-align: center; padding: 18px 24px; border-radius: 12px; margin: 22px 0;">
          ${otp}
        </div>
        <p style="font-size: 12px; color: #5f4b33;">If you did not request this code, you can safely ignore this email.</p>
      </div>
    `,
  });
};

const sendPasswordResetEmail = async ({ to, name, resetUrl }) =>
  deliverEmail({
    to,
    subject: 'Reset your EventSphere password',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 540px; margin: auto; padding: 28px; background: #f6f4f2; border: 1px solid #e5d9bf; border-radius: 16px; color: #232323;">
        <p style="font-size: 11px; letter-spacing: 2px; text-transform: uppercase; color: #da352b; font-weight: bold; margin: 0 0 8px;">EventSphere Account Recovery</p>
        <h2 style="margin: 0 0 12px; color: #232323;">Reset Your Password</h2>
        <p style="font-size: 14px; line-height: 1.6;">Hi ${name || 'there'},</p>
        <p style="font-size: 14px; line-height: 1.6;">Click the button below to choose a new password. This link is valid for <strong>15 minutes</strong>.</p>
        <div style="text-align: center; margin: 26px 0;">
          <a href="${resetUrl}" style="display: inline-block; background: #da352b; color: #ffffff; text-decoration: none; font-weight: bold; font-size: 14px; padding: 14px 28px; border-radius: 999px;">
            Reset My Password
          </a>
        </div>
        <p style="font-size: 12px; color: #5f4b33; word-break: break-all;">Or copy and open this link:<br/>${resetUrl}</p>
      </div>
    `,
  });

const sendBookingConfirmationEmail = async ({
  to,
  attendeeName,
  eventTitle,
  bookingCode,
  tierName,
  quantity,
  totalAmount,
}) => {
  try {
    return await deliverEmail({
      to,
      subject: `Your EventSphere Ticket: ${eventTitle} (${bookingCode})`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #232323; margin-top: 0;">Booking Confirmed!</h2>
          <p>Hi ${attendeeName},</p>
          <p>Your seats for <strong>${eventTitle}</strong> are confirmed.</p>
          <div style="background: #f6f4f2; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p style="margin: 4px 0;"><strong>Booking Code:</strong> ${bookingCode}</p>
            <p style="margin: 4px 0;"><strong>Tier:</strong> ${tierName} &times; ${quantity}</p>
            <p style="margin: 4px 0;"><strong>Total Paid:</strong> ${totalAmount === 0 ? 'FREE' : `INR ${totalAmount}`}</p>
          </div>
          <p>Log into EventSphere anytime to view your QR e-ticket or download the PDF.</p>
        </div>
      `,
    });
  } catch (error) {
    console.warn('Email send failed:', error.message);
    return { sent: false, mode: 'error', error: error.message };
  }
};

module.exports = {
  sendOtpEmail,
  sendPasswordResetEmail,
  sendBookingConfirmationEmail,
};
