const { db, writeTransaction } = require('./db');
const { hashPassword } = require('../middleware/auth.middleware');

async function seed() {
  if (db.prepare("SELECT 1 FROM users WHERE email = 'admin@olivetable.test'").get()) return;

  const [adminPassword, customerPassword] = await Promise.all([
    hashPassword('AdminDemo123!'),
    hashPassword('CustomerDemo123!')
  ]);

  writeTransaction(() => {
    const insertUser = db.prepare(`
      INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)
      ON CONFLICT(email) DO NOTHING
    `);
    insertUser.run('Demo Admin', 'admin@olivetable.test', adminPassword, 'admin');
    insertUser.run('Demo Customer', 'customer@olivetable.test', customerPassword, 'customer');

    const insertTable = db.prepare(`
      INSERT INTO restaurant_tables (number, capacity, status) VALUES (?, ?, ?)
      ON CONFLICT(number) DO NOTHING
    `);
    const capacities = [2, 2, 4, 4, 4, 6, 6, 8];
    capacities.forEach((capacity, index) => {
      insertTable.run(index + 1, capacity, index === 7 ? 'out_of_service' : 'available');
    });
  });
}

module.exports = seed;
