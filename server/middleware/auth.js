const jwt = require('jsonwebtoken');

function signJwt(payload) {
  return jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: `${process.env.JWT_EXPIRES_DAYS || 7}d`,
  });
}

function requireAuth(req, res, next) {
  try {
    const token =
      (req.cookies && req.cookies.token) ||
      (req.headers.authorization && req.headers.authorization.split(' ')[1]);
    if (!token) return res.status(401).json({ error: 'Unauthorized' });
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { uid, email, rollNo, verifiedStudent }
    return next();
  } catch (e) {
    return res.status(401).json({ error: 'Unauthorized' });
  }
}

function requireVerifiedStudent(req, res, next) {
  if (!req.user?.verifiedStudent) {
    return res.status(403).json({ error: 'IITK verified student required' });
  }
  return next();
}

module.exports = { signJwt, requireAuth, requireVerifiedStudent };