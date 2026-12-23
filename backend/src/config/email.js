const nodemailer = require('nodemailer');
const { isDev } = require('./security');

let transporter;

function createEmailTransporter() {
  const { SMTP_HOST: host, SMTP_USER: user, SMTP_PASS: pass, SMTP_PORT } = process.env;
  if (!host || !user || !pass || host.includes('example.com')) {
    // Never pretend an email was sent on a live site.
    if (!isDev()) throw Object.assign(new Error('Email is not set up'), { statusCode: 503 });
    return { isMock: true, sendMail: async (mail) => ({ messageId: `mock-email-${Date.now()}`, accepted: [mail.to] }) };
  }
  const port = Number(SMTP_PORT || 587);
  const key = [host, port, user, pass].join('|');
  if (transporter?.key !== key) {
    transporter = {
      key,
      client: nodemailer.createTransport({ host, port, secure: port === 465, auth: { user, pass }, connectionTimeout: 10000, greetingTimeout: 10000, socketTimeout: 15000 })
    };
  }
  return transporter.client;
}

module.exports = { createEmailTransporter };
