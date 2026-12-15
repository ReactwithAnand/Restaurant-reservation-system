const express = require('express');
const session = require('express-session');
const { randomBytes } = require('node:crypto');
const { join } = require('node:path');
const authRoutes = require('./routes/auth.routes');
const reservationRoutes = require('./routes/reservation.routes');
const tableRoutes = require('./routes/table.routes');
const { cookieName } = require('./middleware/auth.middleware');
const seed = require('./database/seed');

const app = express();
const client = join(__dirname, '..', 'client');
const port = Number(process.env.PORT || 3000);
app.disable('x-powered-by');

app.use('/api', (req, res, next) => {
  res.set('Cache-Control', 'no-store');
  if (!['GET', 'HEAD', 'OPTIONS'].includes(req.method) && !req.is('application/json')) {
    return res.status(415).json({ message: 'Send the request as JSON.' });
  }
  next();
});
app.use('/api', express.json({ limit: '16kb' }));
app.use('/api', session({
  name: cookieName,
  secret: process.env.SESSION_SECRET || randomBytes(32).toString('hex'),
  resave: false,
  saveUninitialized: false,
  cookie: { httpOnly: true, sameSite: 'lax', maxAge: 8 * 60 * 60 * 1000 }
}));

app.use('/api/auth', authRoutes);
app.use('/api/reservations', reservationRoutes);
app.use('/api/tables', tableRoutes);
app.use('/api', (req, res) => res.status(404).json({ message: 'API route not found.' }));

const vendorFiles = {
  'angular.min.js': require.resolve('angular/angular.min.js'),
  'angular-route.min.js': require.resolve('angular-route/angular-route.min.js'),
  'bootstrap.min.css': require.resolve('bootstrap/dist/css/bootstrap.min.css')
};
Object.entries(vendorFiles).forEach(([name, file]) => {
  app.get(`/vendor/${name}`, (req, res) => res.sendFile(file));
});
app.use(express.static(client));
app.get(/^[^.]*$/, (req, res) => res.sendFile(join(client, 'index.html')));

app.use((error, req, res, next) => {
  if (res.headersSent) return next(error);
  if (error.type === 'entity.parse.failed') return res.status(400).json({ message: 'The request contains invalid JSON.' });
  if (error.status === 413) return res.status(413).json({ message: 'The request body is too large.' });
  if (error.errcode === 5) return res.status(503).json({ message: 'The reservation system is busy. Please try again.' });
  console.error(error);
  res.status(500).json({ message: 'Something went wrong. Please try again.' });
});

seed().then(() => {
  const server = app.listen(port, '127.0.0.1', () => {
    console.log(`The Olive Table is running at http://127.0.0.1:${server.address().port}`);
  });
}).catch(error => {
  console.error('Could not initialize the restaurant database.', error);
  process.exitCode = 1;
});
