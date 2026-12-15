const timeZone = 'Asia/Kolkata';
const opensAt = '12:00';
const closesAt = '22:00';
const durationMinutes = 90;
const slotMinutes = 30;
const maxGuests = 20;

const clock = new Intl.DateTimeFormat('en-GB', {
  timeZone, year: 'numeric', month: '2-digit', day: '2-digit',
  hour: '2-digit', minute: '2-digit', hourCycle: 'h23'
});

function toMinutes(time) {
  const [hour, minute] = time.split(':').map(Number);
  return hour * 60 + minute;
}

function formatTime(minutes) {
  const hour = String(Math.floor(minutes / 60)).padStart(2, '0');
  const minute = String(minutes % 60).padStart(2, '0');
  return `${hour}:${minute}`;
}

function restaurantNow() {
  const parts = Object.fromEntries(clock.formatToParts().map(({ type, value }) => [type, value]));
  return { date: `${parts.year}-${parts.month}-${parts.day}`, minutes: toMinutes(`${parts.hour}:${parts.minute}`) };
}

function isValidDate(date) {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date) || date < '0001-01-01') {
    return false;
  }
  const parsed = new Date(`${date}T00:00:00Z`);
  return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
}

const slots = [];
for (let start = toMinutes(opensAt); start + durationMinutes <= toMinutes(closesAt); start += slotMinutes) {
  slots.push(formatTime(start));
}

module.exports = {
  timeZone, opensAt, closesAt, durationMinutes, slotMinutes, maxGuests, slots,
  toMinutes, formatTime, restaurantNow, isValidDate
};
