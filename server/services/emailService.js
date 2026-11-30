const nodemailer = require('nodemailer');

const isSmtpConfigured = () =>
  Boolean(process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS);

const sendBookingConfirmationEmail = async ({ to, attendeeName, eventTitle, bookingCode, tierName, quantity, totalAmount }) => {
  if (!isSmtpConfigured()) {
    console.log(
      `[Email Demo Mode] Booking confirmation for ${to}: ${bookingCode} (${eventTitle}, ${tierName} x${quantity}, INR ${totalAmount})`
    );
    return { sent: false, mode: 'demo' };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT) || 587,
      secure: Number(process.env.SMTP_PORT) === 465,
      connectionTimeout: 4000,
      greetingTimeout: 4000,
      socketTimeout: 5000,
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    await transporter.sendMail({
      from: process.env.EMAIL_FROM || process.env.SMTP_USER,
      to,
      subject: `Your EventSphere Ticket: ${eventTitle} (${bookingCode})`,
      html: `
        <div style="font-family: Arial, sans-serif; max-width: 560px; margin: auto; padding: 24px; border: 1px solid #e2e8f0; border-radius: 12px;">
          <h2 style="color: #0f172a; margin-top: 0;">Booking Confirmed!</h2>
          <p>Hi ${attendeeName},</p>
          <p>Your seats for <strong>${eventTitle}</strong> are confirmed.</p>
          <div style="background: #f8fafc; padding: 16px; border-radius: 8px; margin: 16px 0;">
            <p style="margin: 4px 0;"><strong>Booking Code:</strong> ${bookingCode}</p>
            <p style="margin: 4px 0;"><strong>Tier:</strong> ${tierName} &times; ${quantity}</p>
            <p style="margin: 4px 0;"><strong>Total Paid:</strong> ${totalAmount === 0 ? 'FREE' : `INR ${totalAmount}`}</p>
          </div>
          <p>Log into EventSphere anytime to view your QR e-ticket or download the PDF.</p>
        </div>
      `,
    });
    return { sent: true, mode: 'smtp' };
  } catch (error) {
    console.warn('Email send failed:', error.message);
    return { sent: false, mode: 'error', error: error.message };
  }
};

module.exports = { sendBookingConfirmationEmail };
