const { createEmailTransporter } = require('../config/email');
const { business, formatWhen, money, siteUrl } = require('../config/business');

const escape = (value) =>
  String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const oneLine = (value) => String(value ?? '').replace(/[\r\n]+/g, ' ').trim();

// lines: strings, or [label, value] pairs. Everything is escaped, because some of it is typed by visitors.
async function sendEmail({ to, subject, lines, replyTo }) {
  const text = lines.map((l) => (Array.isArray(l) ? `${l[0]}: ${l[1]}` : l)).join('\n\n');
  const html = `<div style="font-family:Arial,sans-serif;font-size:16px;line-height:1.6;color:#111517;max-width:560px">
<p style="font-size:20px;font-weight:bold">${escape(business.name)}</p>
${lines.map((l) => (Array.isArray(l) ? `<p style="margin:6px 0"><span style="color:#636b70">${escape(l[0])}:</span> ${escape(l[1]).replace(/\n/g, '<br>')}</p>` : `<p>${escape(l).replace(/\n/g, '<br>')}</p>`)).join('\n')}
</div>`;
  return createEmailTransporter().sendMail({
    from: process.env.EMAIL_FROM || `${business.name} <${business.email}>`,
    to,
    subject: oneLine(subject),
    text,
    html,
    ...(replyTo && { replyTo })
  });
}

const minutes = () => Number(process.env.OTP_EXPIRY_MINUTES || 10);
const ownerEmail = () => process.env.OWNER_EMAIL || business.email;

const sendOTPEmail = (to, code) =>
  sendEmail({ to, subject: `${code} is your ${business.name} code`, lines: ['Use this code to verify your email address:', code, `It works for ${minutes()} minutes. If you didn’t ask for it, ignore this email.`] });

const sendResetEmail = (to, code) =>
  sendEmail({ to, subject: `Reset your ${business.name} password`, lines: ['Use this code to choose a new password:', code, `It works for ${minutes()} minutes. If you didn’t ask for it, ignore this email. Your password stays the same.`] });

const TYPES = { TEST_DRIVE: 'Test drive', PURCHASE_RESERVATION: 'Reservation' };
const details = (b) => [
  ['Car', b.car.name],
  ['Appointment', TYPES[b.bookingType]],
  ['When', formatWhen(b.scheduledDate, b.showroomCity)],
  ['Showroom', b.showroomCity],
  ...(b.totalAmount ? [['Deposit, paid at the showroom', money(b.totalAmount)]] : []),
  ...(b.notes ? [['Notes', b.notes]] : [])
];

const CUSTOMER = {
  PENDING: ['We’ve received your request', 'Thank you. We’ll check the car and the time, then email you to confirm.'],
  CONFIRMED: ['Your appointment is confirmed', 'We look forward to seeing you. Please bring your driving license.'],
  CANCELLED: ['Your appointment is cancelled', 'If you didn’t expect this, reply to this email or call us.']
};

async function sendBookingEmails(booking, user, byCustomer) {
  const jobs = [];
  const message = CUSTOMER[booking.status];
  if (message) {
    jobs.push(sendEmail({
      to: user.email,
      replyTo: business.email,
      subject: `${message[0]}: ${booking.car.name}`,
      lines: [`Hello ${user.name},`, message[1], ...details(booking), `See your appointments: ${siteUrl()}/dashboard`, `Questions? ${business.phone}`]
    }));
  }
  if (byCustomer) {
    jobs.push(sendEmail({
      to: ownerEmail(),
      replyTo: user.email,
      subject: `${booking.status === 'CANCELLED' ? 'Cancelled' : 'New'} ${TYPES[booking.bookingType].toLowerCase()}: ${booking.car.name}`,
      lines: [['Customer', user.name], ['Email', `${user.email}${user.isEmailVerified ? '' : ' (not verified)'}`], ['Phone', user.phone], ...details(booking), `Manage it: ${siteUrl()}/admin`]
    }));
  }
  return settle(jobs);
}

const sendContactEmail = (m) =>
  settle([sendEmail({ to: ownerEmail(), replyTo: m.email, subject: `Website message from ${m.name}`, lines: [['Name', m.name], ['Email', m.email], ...(m.phone ? [['Phone', m.phone]] : []), m.message] })]);

// The booking or message is already saved, so a mail problem is logged and never shown as a failed booking.
async function settle(jobs) {
  for (const r of await Promise.allSettled(jobs)) if (r.status === 'rejected') console.error('[Email not sent]', r.reason.message);
}

module.exports = { sendOTPEmail, sendResetEmail, sendBookingEmails, sendContactEmail };
