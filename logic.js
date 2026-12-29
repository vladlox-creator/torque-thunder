// The garage's rules, with nothing that needs a page, so tools/test_torque.mjs can test them.
const pad2 = (n) => String(n).padStart(2, '0');
const hhmm = (minutes) => `${pad2(Math.floor(minutes / 60))}:${pad2(minutes % 60)}`;
const dateKey = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

// ---------- The garage's clock and opening hours ----------
// UK time, wherever the visitor is: a Date whose hours and day read like the clock on the garage wall
const garageNow = (d = new Date()) => {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Europe/London', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric', hourCycle: 'h23',
  }).formatToParts(d);
  const p = Object.fromEntries(parts.map(({ type, value }) => [type, Number(value)]));
  return new Date(p.year, p.month - 1, p.day, p.hour, p.minute, p.second);
};
const nowMinutes = (d = garageNow()) => d.getHours() * 60 + d.getMinutes();
// Minutes from midnight; Sunday closed
const HOURS = { 0: null, 1: [480, 1140], 2: [480, 1140], 3: [480, 1140], 4: [480, 1140], 5: [480, 1140], 6: [540, 900] };
const HOLIDAYS = ['12-25', '12-26', '01-01'];
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
// [open, close] on a date, or null when the garage is closed all day
const hoursOn = (d) => (HOLIDAYS.includes(dateKey(d).slice(5)) ? null : HOURS[d.getDay()]);
const isOpenNow = (d = garageNow()) => {
  const h = hoursOn(d);
  return Boolean(h) && nowMinutes(d) >= h[0] && nowMinutes(d) < h[1];
};
// The first open day from `ahead` days on: when it is, in words, and its opening time
const nextOpening = (d, ahead) => {
  const dayAfter = (n) => new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
  while (!hoursOn(dayAfter(ahead))) ahead += 1;
  const next = dayAfter(ahead);
  return { when: ahead === 0 ? 'today' : ahead === 1 ? 'tomorrow' : DAY_NAMES[next.getDay()], opens: hoursOn(next)[0] };
};
const openStatusText = (d = garageNow()) => {
  const today = hoursOn(d);
  if (isOpenNow(d)) return `Open now · until ${hhmm(today[1])}`;
  const { when, opens } = nextOpening(d, today && nowMinutes(d) < today[0] ? 0 : 1);
  return `Closed · opens ${when} at ${hhmm(opens)}`;
};
// When a car is ready, while the garage is open. Work stops half an hour before closing and goes on the next open day.
const readyText = (minutesLeft, d = garageNow()) => {
  const left = nowMinutes(d) + minutesLeft - (hoursOn(d)[1] - 30);
  if (left <= 0) return `by ${hhmm(nowMinutes(d) + minutesLeft)} today`;
  const { when, opens } = nextOpening(d, 1);
  return `${when} by ${hhmm(opens + Math.min(left, minutesLeft))}`;
};

// The first day an MOT can be renewed and keep its date next year: a month minus a day before it runs out (gov.uk/getting-an-mot).
// runsOut is yyyy-mm-dd, from a date input.
const motRenewal = (runsOut, today = garageNow()) => {
  const [y, m, d] = runsOut.split('-').map(Number);
  const lastDayOfMonthBefore = new Date(y, m - 1, 0).getDate();
  const from = new Date(y, m - 2, Math.min(d, lastDayOfMonthBefore) + 1);
  const state = runsOut < dateKey(today) ? 'expired' : dateKey(from) <= dateKey(today) ? 'now' : 'later';
  return { from: dateKey(from), state };
};

// Bigger cars cost more; prices end in 9 like the printed ones
const SIZE_FACTOR = { small: 1, family: 1.15, large: 1.35 };
const sizedPrice = (base, size) => (size === 'small' ? base : Math.round((base * SIZE_FACTOR[size]) / 5) * 5 - 1);

// A calendar file for a booking. day is yyyy-mm-dd, slot is minutes from midnight, and the drop-off is blocked out for half an hour.
const icsEscape = (text) => text.replace(/[\\,;]/g, (c) => `\\${c}`);
const bookingCalendar = ({ ref, car, day, slot }, now = new Date()) => {
  const stamp = (minutes) => `${day.replaceAll('-', '')}T${hhmm(minutes).replace(':', '')}00`;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Torque and Thunder//Demo//EN', 'BEGIN:VEVENT',
    `UID:${ref}@torque-thunder.example`, `DTSTAMP:${now.toISOString().replace(/[-:]|\.\d+/g, '')}`, `DTSTART:${stamp(slot)}`, `DTEND:${stamp(slot + 30)}`,
    `SUMMARY:${icsEscape(`Drop off ${car} at Torque & Thunder`)}`, `DESCRIPTION:${icsEscape(`Job number ${ref}. Demo booking.`)}`,
    'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
};
