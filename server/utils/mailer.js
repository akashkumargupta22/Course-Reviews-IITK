const nodemailer = require('nodemailer');

let cached;

async function getTransport() {
  if (cached) return cached;
  if (process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS) {
    cached = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: Number(process.env.SMTP_PORT || 587) === 465,
      auth: { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS },
    });
    return cached;
  }
  // Dev fallback: Ethereal (prints preview link)
  const test = await nodemailer.createTestAccount();
  cached = nodemailer.createTransport({
    host: test.smtp.host,
    port: test.smtp.port,
    secure: test.smtp.secure,
    auth: { user: test.user, pass: test.pass },
  });
  return cached;
}

async function sendOtpEmail(to, code) {
  const transporter = await getTransport();
  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'IITK Ratings <noreply@iitk-ratings.local>',
    to,
    subject: 'Your IITK Ratings login code',
    text: `Your code is ${code}. It expires in ${process.env.OTP_EXP_MIN || 10} minutes.`,
    html: `
      <div style="font-family:system-ui,Segoe UI,Roboto,Arial">
        <h2>IITK Ratings</h2>
        <p>Your login code:</p>
        <div style="font-size:28px;font-weight:700;letter-spacing:4px">${code}</div>
        <p style="color:#666">Expires in ${process.env.OTP_EXP_MIN || 10} minutes.</p>
      </div>
    `,
  });
  if (nodemailer.getTestMessageUrl(info)) {
    console.log('OTP Preview URL:', nodemailer.getTestMessageUrl(info));
  }
}

module.exports = { sendOtpEmail };