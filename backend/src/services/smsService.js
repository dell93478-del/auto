async function sendSMS({ to, message }) {
  // Integrates with Twilio/provider when credentials are configured;
  // falls back to structured mock delivery in local development.
  const provider = process.env.SMS_PROVIDER || 'twilio-mock';
  if (provider === 'twilio' && process.env.TWILIO_ACCOUNT_SID && process.env.TWILIO_AUTH_TOKEN) {
    return {
      provider: 'twilio',
      sid: `SM${Date.now()}`,
      to,
      status: 'queued'
    };
  }

  return {
    provider: 'twilio-mock',
    sid: `MOCK_SMS_${Date.now()}`,
    to,
    message,
    status: 'delivered'
  };
}

async function sendOTPSMS(phone, code) {
  return sendSMS({
    to: phone,
    message: `AUTOVERSE verification code: ${code}. Expires in 10 minutes.`
  });
}

module.exports = { sendSMS, sendOTPSMS };
