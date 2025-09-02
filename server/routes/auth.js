const router = require('express').Router();
const rateLimit = require('express-rate-limit');
const bcrypt = require('bcryptjs');
const { sendOtpEmail } = require('../utils/mailer');
const Otp = require('../models/Otp');
const User = require('../models/User');
const { signJwt, requireAuth } = require('../middleware/auth');

const startLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 5 });    // 5 per 10 min
const verifyLimiter = rateLimit({ windowMs: 10 * 60 * 1000, max: 10 });  // 10 per 10 min

function isIITK(email) {
  return /@iitk\.ac\.in$/i.test(email || '');
}
function validRoll(roll) {
  // TODO: adjust to exact IITK format if needed
  return /^[A-Za-z0-9\-]{5,15}$/.test((roll || '').trim());
}

router.post('/start', startLimiter, async (req, res) => {
  try {
    let { email, rollNo } = req.body || {};
    email = String(email || '').trim().toLowerCase();
    rollNo = String(rollNo || '').trim();

    if (!isIITK(email)) return res.status(400).json({ error: 'IITK email required' });
    if (!validRoll(rollNo)) return res.status(400).json({ error: 'Invalid roll number' });

    // issue a new OTP
    const code = String(Math.floor(100000 + Math.random() * 900000)); // 6 digits
    const codeHash = await bcrypt.hash(code, 10);
    const expiresAt = new Date(Date.now() + (Number(process.env.OTP_EXP_MIN || 10) * 60 * 1000));

    await Otp.create({
      email,
      codeHash,
      rollNo,
      purpose: 'login',
      expiresAt,
      attempts: 0,
      consumed: false,
      ip: req.ip,
    });

    await sendOtpEmail(email, code);
    res.json({ ok: true, message: 'OTP sent' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to start auth' });
  }
});

router.post('/verify', verifyLimiter, async (req, res) => {
  try {
    let { email, code } = req.body || {};
    email = String(email || '').trim().toLowerCase();
    code = String(code || '').trim();

    if (!isIITK(email)) return res.status(400).json({ error: 'IITK email required' });
    const otp = await Otp.findOne({ email, purpose: 'login', consumed: false }).sort({ createdAt: -1 });
    if (!otp) return res.status(400).json({ error: 'No OTP pending' });
    if (otp.expiresAt < new Date()) return res.status(400).json({ error: 'OTP expired' });
    if (otp.attempts >= 5) return res.status(429).json({ error: 'Too many attempts' });

    const match = await bcrypt.compare(code, otp.codeHash);
    if (!match) {
      otp.attempts += 1;
      await otp.save();
      return res.status(400).json({ error: 'Invalid code' });
    }

    otp.consumed = true;
    await otp.save();

    // Upsert user and mark verifiedStudent = true
    const user = await User.findOneAndUpdate(
      { email },
      { $set: { email, rollNo: otp.rollNo, verifiedStudent: true, lastLoginAt: new Date() }, $setOnInsert: { createdAt: new Date() } },
      { new: true, upsert: true }
    );

    const token = signJwt({
      uid: user._id.toString(),
      email: user.email,
      rollNo: user.rollNo,
      verifiedStudent: user.verifiedStudent,
    });

    // set HttpOnly cookie
    const prod = process.env.NODE_ENV === 'production';
    res.cookie('token', token, {
      httpOnly: true,
      secure: prod,
      sameSite: prod ? 'none' : 'lax',
      maxAge: Number(process.env.JWT_EXPIRES_DAYS || 7) * 24 * 60 * 60 * 1000,
    });

    res.json({ ok: true, user: { email: user.email, rollNo: user.rollNo, verifiedStudent: user.verifiedStudent } });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to verify OTP' });
  }
});

router.get('/me', requireAuth, async (req, res) => {
  try {
    const user = await User.findById(req.user.uid).lean();
    if (!user) return res.status(401).json({ error: 'Unauthorized' });
    res.json({ email: user.email, rollNo: user.rollNo, verifiedStudent: user.verifiedStudent });
  } catch (e) {
    res.status(500).json({ error: 'Failed to get user' });
  }
});

router.post('/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  });
  res.json({ ok: true });
});

module.exports = router;