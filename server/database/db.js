const { DatabaseSync } = require('node:sqlite');
const { mkdirSync, readFileSync } = require('node:fs');
const { dirname, join } = require('node:path');

const filename = process.env.SQLITE_FILE || join(__dirname, 'data', 'restaurant.sqlite');
if (filename !== ':memory:') mkdirSync(dirname(filename), { recursive: true });

const db = new DatabaseSync(filename, { timeout: 5000 });
db.exec('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
db.exec(readFileSync(join(__dirname, 'schema.sql'), 'utf8'));

// The callback must do only synchronous work so the transaction stays on this connection.
function writeTransaction(write) {
  db.exec('BEGIN IMMEDIATE');
  try {
    const result = write();
    db.exec('COMMIT');
    return result;
  } catch (error) {
    db.exec('ROLLBACK');
    throw error;
  }
}

module.exports = { db, writeTransaction };
