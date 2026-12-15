CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY,
    name TEXT NOT NULL,
    email TEXT NOT NULL COLLATE NOCASE UNIQUE,
    password_hash TEXT NOT NULL,
    role TEXT NOT NULL CHECK (role IN ('customer', 'admin'))
);

CREATE TABLE IF NOT EXISTS restaurant_tables (
    id INTEGER PRIMARY KEY,
    number INTEGER NOT NULL UNIQUE CHECK (number > 0),
    capacity INTEGER NOT NULL CHECK (capacity > 0),
    status TEXT NOT NULL DEFAULT 'available' CHECK (status IN ('available', 'out_of_service'))
);

CREATE TABLE IF NOT EXISTS reservations (
    id INTEGER PRIMARY KEY,
    user_id INTEGER NOT NULL REFERENCES users(id),
    table_id INTEGER NOT NULL REFERENCES restaurant_tables(id),
    date TEXT NOT NULL,
    start_minutes INTEGER NOT NULL CHECK (start_minutes >= 0),
    end_minutes INTEGER NOT NULL CHECK (end_minutes > start_minutes AND end_minutes <= 1440),
    guests INTEGER NOT NULL CHECK (guests > 0),
    status TEXT NOT NULL DEFAULT 'confirmed' CHECK (status IN ('confirmed', 'completed', 'cancelled'))
);

CREATE INDEX IF NOT EXISTS reservations_by_table_and_slot
ON reservations (table_id, date, start_minutes) WHERE status <> 'cancelled';

CREATE INDEX IF NOT EXISTS reservations_by_customer
ON reservations (user_id, date, start_minutes);

-- SQLite runs this check within the same write as the insert.
CREATE TRIGGER IF NOT EXISTS prevent_reservation_overlap
BEFORE INSERT ON reservations
WHEN NEW.status <> 'cancelled' AND EXISTS (
    SELECT 1 FROM reservations
    WHERE table_id = NEW.table_id AND date = NEW.date AND status <> 'cancelled'
      AND start_minutes < NEW.end_minutes AND end_minutes > NEW.start_minutes
)
BEGIN
    SELECT RAISE(ABORT, 'reservation_overlap');
END;
