const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || '5f4dcc3b5aa765d61d8327deb882cf99';

function authenticateToken(req, res, next) {
  const token = req.cookies?.auth_token || req.headers?.authorization?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'Access token missing' });

  try {
    const user = jwt.verify(token, JWT_SECRET);
    req.user = user; // Attach user to request object
    next();
  } catch (err) {
    return res.status(403).json({ message: 'Invalid or expired token' });
  }
}

module.exports = authenticateToken;
