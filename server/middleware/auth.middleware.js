const { randomBytes, scrypt, timingSafeEqual } = require('node:crypto');
const { promisify } = require('node:util');

const deriveKey = promisify(scrypt);
const cookieName = 'olive_table.sid';

async function hashPassword(password) {
  const salt = randomBytes(16).toString('hex');
  const key = await deriveKey(password, salt, 64);
  return `${salt}:${key.toString('hex')}`;
}

async function verifyPassword(password, passwordHash) {
  const [salt, hash] = passwordHash.split(':');
  const key = await deriveKey(password, salt, 64);
  return timingSafeEqual(Buffer.from(hash, 'hex'), key);
}

function requireUser(req, res, next) {
  if (!req.session.user) return res.status(401).json({ message: 'Please sign in first.' });
  next();
}

function requireRole(role) {
  return [requireUser, (req, res, next) => {
    if (req.session.user.role !== role) {
      return res.status(403).json({ message: 'Your account cannot access this feature.' });
    }
    next();
  }];
}

module.exports = { cookieName, hashPassword, verifyPassword, requireUser, requireRole };
