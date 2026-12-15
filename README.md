# The Olive Table

A college project for restaurant reservations and table management. Customers book and cancel their own reservations. Staff manage restaurant tables, review bookings, and record cancellations or completed visits.

## Run locally

Install Node.js **24 or newer**. From the `Restaurant` workspace in PowerShell, run:

```powershell
cd .\restaurant-reservation-system
npm.cmd ci
npm.cmd start
```

Open [http://127.0.0.1:3000](http://127.0.0.1:3000). First startup creates `server/database/data/restaurant.sqlite` and seeds the demo accounts and eight tables. Stop the server with `Ctrl+C`.

| Role | Email | Password |
| --- | --- | --- |
| Customer | `customer@olivetable.test` | `CustomerDemo123!` |
| Admin | `admin@olivetable.test` | `AdminDemo123!` |

The demo uses local server-side sessions with signed, HttpOnly cookies. Session state lasts until the server restarts or the session expires. Accounts, tables, and reservations persist in SQLite. The app uses the AngularJS 1.8.x version required by the project and is configured for a local demonstration.

## Project layout

| Location | Responsibility |
| --- | --- |
| `client/index.html` | AngularJS app shell with the navbar and active page |
| `client/assets/` | Shared styles and the home page photograph |
| `client/app/app.module.js`, `app.routes.js` | Module setup, route definitions, and role-based navigation |
| `client/app/services/` | Session state and API calls through `$http` |
| `client/app/components/` | Reusable navbar, booking form, reservation list, table cards, and status badges |
| `client/app/pages/` | Eight route components with their own JavaScript and HTML |
| `server/server.js` | Express entry point, cookie sessions, API mounting, and static client files |
| `server/routes/`, `server/controllers/`, `server/middleware/` | REST routes, application logic, and server-side access checks |
| `server/config/restaurant.config.js` | Opening hours, booking duration, seating times, and restaurant time zone |
| `server/database/` | SQLite connection, schema, transaction helper, and demo seed |

## Booking flow

1. A customer selects a date, a seating time, and a party size. The app uses the restaurant's local time in Kolkata. Service runs daily from noon to 10 PM, with seatings every 30 minutes and a 90-minute reservation window.
2. The frontend asks Express for the table statuses and filters the response by capacity and availability. The customer selects an available table and confirms.
3. The server checks the requested date, slot, party size, and table status. A SQLite transaction protects the table check and insert. The database trigger rejects overlapping reservations on the same table, even when two customers submit together. Reservations may touch at their start and end times.
4. A cancellation releases its slot. Returning to the booking page restores the customer's last search and fetches fresh availability. A completed visit still counts as occupancy during its recorded interval. A customer can change only their own upcoming reservations by cancelling them. Staff can complete or cancel any confirmed reservation.
5. Staff can configure a table independently of its slot availability. Taking a table out of service prevents new bookings and preserves existing reservations for staff to resolve. SQLite retains the sample and user-entered data between runs.

You can set `PORT` before startup to use a different port, or set `SQLITE_FILE` to use an alternate database. Set `SQLITE_FILE` to `:memory:` for an isolated demo that resets when the server stops.

## Home page artwork

The built-in ImageGen tool created `client/assets/images/dining-room.png` with this prompt.

> Use case: photorealistic-natural. Asset type: landscape hero photograph for a neighborhood restaurant reservation website. An intimate, elegant bistro dining room just before evening service, with warm amber wall sconces, dark olive-green banquettes, rich walnut dining tables, ivory plates, linen napkins, delicate stemware, and a few small arrangements of white flowers. Frame the scene from table height with a meticulously set table at center-right and a deep restaurant interior behind it. Soft warm light and realistic shadows, deep olive and warm brown palette, editorial hospitality photography, natural materials. Landscape 3:2, no people, text, signage, or watermarks.
