const { db, writeTransaction } = require('../database/db');
const config = require('../config/restaurant.config');

const reservationDetails = `
  SELECT r.id, r.date, r.start_minutes AS startMinutes, r.end_minutes AS endMinutes,
    r.guests, r.status, t.number AS tableNumber, u.name AS customerName
  FROM reservations r
  JOIN restaurant_tables t ON t.id = r.table_id
  JOIN users u ON u.id = r.user_id
`;

function formatReservation(row, now) {
  const { startMinutes, endMinutes, ...reservation } = row;
  return {
    ...reservation,
    time: config.formatTime(startMinutes),
    endTime: config.formatTime(endMinutes),
    isUpcoming: row.date > now.date || (row.date === now.date && startMinutes > now.minutes)
  };
}

function list(req, res) {
  const user = req.session.user;
  const order = 'ORDER BY r.date DESC, r.start_minutes DESC, r.id DESC';
  const rows = user.role === 'admin'
    ? db.prepare(`${reservationDetails} ${order}`).all()
    : db.prepare(`${reservationDetails} WHERE r.user_id = ? ${order}`).all(user.id);
  const now = config.restaurantNow();
  res.json({ reservations: rows.map(row => formatReservation(row, now)) });
}

function create(req, res) {
  const { tableId, date, time, guests } = req.body || {};
  if (!Number.isSafeInteger(tableId) || tableId < 1 || !config.isValidDate(date)) {
    return res.status(400).json({ message: 'Choose a valid date and table.' });
  }
  if (!config.slots.includes(time)) {
    return res.status(400).json({ message: 'Choose a seating time during opening hours.' });
  }
  if (!Number.isInteger(guests) || guests < 1 || guests > config.maxGuests) {
    return res.status(400).json({ message: `Enter a party size from 1 to ${config.maxGuests}.` });
  }

  const start = config.toMinutes(time);
  const now = config.restaurantNow();
  if (date < now.date || (date === now.date && start <= now.minutes)) {
    return res.status(400).json({ message: 'Choose a date and time in the future.' });
  }

  const unavailable = 'This table is no longer available for your party. Please choose another table.';
  let reservation;
  try {
    reservation = writeTransaction(() => {
      const table = db.prepare('SELECT capacity, status FROM restaurant_tables WHERE id = ?').get(tableId);
      if (!table || table.status !== 'available' || table.capacity < guests) return null;

      const result = db.prepare(`
        INSERT INTO reservations (user_id, table_id, date, start_minutes, end_minutes, guests)
        VALUES (?, ?, ?, ?, ?, ?)
      `).run(req.session.user.id, tableId, date, start, start + config.durationMinutes, guests);
      const row = db.prepare(`${reservationDetails} WHERE r.id = ?`).get(result.lastInsertRowid);
      return formatReservation(row, now);
    });
  } catch (error) {
    if (error.message !== 'reservation_overlap') throw error;
  }

  if (!reservation) return res.status(409).json({ message: unavailable });
  res.status(201).json({ reservation });
}

function updateStatus(req, res) {
  const id = Number(req.params.id);
  const status = req.body?.status;
  const user = req.session.user;
  if (!Number.isSafeInteger(id) || id < 1 || !['cancelled', 'completed'].includes(status)) {
    return res.status(400).json({ message: 'Choose a valid reservation and status.' });
  }
  if (user.role === 'customer' && status !== 'cancelled') {
    return res.status(403).json({ message: 'Customers can only cancel their own reservations.' });
  }

  const result = writeTransaction(() => {
    const row = user.role === 'admin'
      ? db.prepare(`${reservationDetails} WHERE r.id = ?`).get(id)
      : db.prepare(`${reservationDetails} WHERE r.id = ? AND r.user_id = ?`).get(id, user.id);
    if (!row) return { code: 404, message: 'Reservation not found.' };

    const reservation = formatReservation(row, config.restaurantNow());
    if (reservation.status !== 'confirmed' || (user.role === 'customer' && !reservation.isUpcoming)) {
      return { code: 409, message: 'This reservation can no longer be changed.' };
    }

    db.prepare('UPDATE reservations SET status = ? WHERE id = ?').run(status, id);
    return { reservation: { ...reservation, status } };
  });

  if (result.code) return res.status(result.code).json({ message: result.message });
  res.json(result);
}

module.exports = { list, create, updateStatus };
