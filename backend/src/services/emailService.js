const { createEmailTransporter } = require('../config/email');

async function sendEmail({ to, subject, html, text }) {
  const transporter = createEmailTransporter();
  return transporter.sendMail({
    from: process.env.EMAIL_FROM || 'AUTOVERSE <concierge@autoverse.luxury>',
    to,
    subject,
    text,
    html
  });
}

async function sendOTPEmail(email, code) {
  return sendEmail({
    to: email,
    subject: 'Your AUTOVERSE Concierge Verification Code',
    text: `Your AUTOVERSE email verification code is ${code}. It expires in 10 minutes.`,
    html: `<div style="font-family:Inter,sans-serif;background:#0B0D11;color:#F8FAFC;padding:24px;border-radius:12px;">
      <h2 style="margin:0 0 8px;color:#E11D48;">AUTOVERSE</h2>
      <p style="color:#CBD5E1;">Use this 6-digit security code to verify your email address:</p>
      <div style="font-size:28px;font-weight:700;letter-spacing:6px;padding:14px 20px;background:#141821;border-radius:8px;display:inline-block;margin:12px 0;">${code}</div>
      <p style="color:#94A3B8;font-size:12px;">Valid for 10 minutes.</p>
    </div>`
  });
}

module.exports = { sendEmail, sendOTPEmail };
