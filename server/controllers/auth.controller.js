const { db } = require('../database/db');
const { cookieName, hashPassword, verifyPassword } = require('../middleware/auth.middleware');

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const demoAdminEmail = 'admin@olivetable.test';

function credentials(body) {
  const email = typeof body?.email === 'string' ? body.email.trim().toLowerCase() : '';
  const password = typeof body?.password === 'string' ? body.password : '';
  return { email, password };
}

function startSession(req, res, next, user, status) {
  req.session.regenerate(error => {
    if (error) return next(error);
    req.session.user = user;
    req.session.save(error => {
      if (error) return next(error);
      res.status(status).json({ user });
    });
  });
}

async function register(req, res, next) {
  const name = typeof req.body?.name === 'string' ? req.body.name.trim() : '';
  const { email, password } = credentials(req.body);
  if (name.length < 2 || name.length > 80 || email.length > 254 || !emailPattern.test(email) ||
      password.length < 8 || password.length > 128) {
    return res.status(400).json({ message: 'Enter a name with 2–80 characters, a valid email, and a password with 8–128 characters.' });
  }

  const passwordHash = await hashPassword(password);
  const result = db.prepare(`
    INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, 'customer')
    ON CONFLICT(email) DO NOTHING
  `).run(name, email, passwordHash);

  if (!result.changes) return res.status(409).json({ message: 'An account with that email already exists.' });
  startSession(req, res, next, { id: Number(result.lastInsertRowid), name, email, role: 'customer' }, 201);
}

async function login(req, res, next) {
  const { email, password } = credentials(req.body);
  if (email.length > 254 || !email || !password || password.length > 128) {
    return res.status(400).json({ message: 'Enter your email and password.' });
  }

  const account = db.prepare('SELECT id, name, email, password_hash, role FROM users WHERE email = ?').get(email);
  // An unknown email still performs a password check to keep login timing similar.
  const passwordHash = account?.password_hash || db.prepare('SELECT password_hash FROM users WHERE email = ?').get(demoAdminEmail).password_hash;
  const correctPassword = await verifyPassword(password, passwordHash);
  if (!account || !correctPassword) return res.status(401).json({ message: 'Email or password is incorrect.' });

  const { id, name, role } = account;
  startSession(req, res, next, { id, name, email: account.email, role }, 200);
}

function currentUser(req, res) {
  res.json({ user: req.session.user || null });
}

function logout(req, res, next) {
  req.session.destroy(error => {
    if (error) return next(error);
    res.clearCookie(cookieName, { path: '/' });
    res.sendStatus(204);
  });
}

module.exports = { register, login, currentUser, logout };
