const nodemailer = require('nodemailer');

function createEmailTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass || host.includes('example.com') || user.includes('demo')) {
    return {
      isMock: true,
      async sendMail(mailOptions) {
        return {
          messageId: `mock-email-${Date.now()}`,
          accepted: [mailOptions.to],
          preview: mailOptions
        };
      }
    };
  }

  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: Number(process.env.SMTP_PORT) === 465,
    auth: { user, pass }
  });
}

module.exports = { createEmailTransporter };
