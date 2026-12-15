const { db, writeTransaction } = require('../database/db');
const config = require('../config/restaurant.config');

function settings(req, res) {
  const { opensAt, closesAt, durationMinutes, maxGuests, timeZone, slots } = config;
  const now = config.restaurantNow();
  res.json({ opensAt, closesAt, durationMinutes, maxGuests, timeZone, slots,
    today: now.date, currentTime: config.formatTime(now.minutes) });
}

function list(req, res) {
  const { date, time } = req.query;
  if (!config.isValidDate(date) || !config.slots.includes(time)) {
    return res.status(400).json({ message: 'Choose a valid date and seating time.' });
  }

  const start = config.toMinutes(time);
  const tables = db.prepare(`
    SELECT t.id, t.number, t.capacity, t.status,
      CASE
        WHEN t.status = 'out_of_service' THEN 'out_of_service'
        WHEN EXISTS (
          SELECT 1 FROM reservations r WHERE r.table_id = t.id AND r.date = ?
            AND r.status <> 'cancelled' AND r.start_minutes < ? AND r.end_minutes > ?
        ) THEN 'reserved'
        ELSE 'available'
      END AS availability
    FROM restaurant_tables t ORDER BY t.number
  `).all(date, start + config.durationMinutes, start);
  res.json({ tables });
}

function save(req, res) {
  const id = req.params.id === undefined ? null : Number(req.params.id);
  const { number, capacity, status } = req.body || {};
  if ((id !== null && (!Number.isSafeInteger(id) || id < 1)) ||
      !Number.isInteger(number) || number < 1 || number > 999 ||
      !Number.isInteger(capacity) || capacity < 1 || capacity > config.maxGuests ||
      !['available', 'out_of_service'].includes(status)) {
    return res.status(400).json({ message: `Enter a table number from 1 to 999, a capacity from 1 to ${config.maxGuests}, and a service status.` });
  }

  const result = writeTransaction(() => {
    if (id !== null && !db.prepare('SELECT id FROM restaurant_tables WHERE id = ?').get(id)) {
      return { code: 404, message: 'Table not found.' };
    }
    const duplicate = db.prepare('SELECT id FROM restaurant_tables WHERE number = ?').get(number);
    if (duplicate && duplicate.id !== id) return { code: 409, message: 'That table number is already in use.' };

    if (id === null) {
      const insert = db.prepare('INSERT INTO restaurant_tables (number, capacity, status) VALUES (?, ?, ?)');
      const saved = insert.run(number, capacity, status);
      return { id: Number(saved.lastInsertRowid), number, capacity, status };
    }

    const now = config.restaurantNow();
    const oversizedBooking = db.prepare(`
      SELECT 1 FROM reservations WHERE table_id = ? AND status = 'confirmed' AND guests > ?
        AND (date > ? OR (date = ? AND end_minutes > ?)) LIMIT 1
    `).get(id, capacity, now.date, now.date, now.minutes);
    if (oversizedBooking) return { code: 409, message: 'This capacity is too low for an existing confirmed reservation.' };

    db.prepare('UPDATE restaurant_tables SET number = ?, capacity = ?, status = ? WHERE id = ?')
      .run(number, capacity, status, id);
    return { id, number, capacity, status };
  });

  if (result.code) return res.status(result.code).json({ message: result.message });
  res.status(id === null ? 201 : 200).json({ table: result });
}

module.exports = { settings, list, save };
