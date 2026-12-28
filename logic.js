// The garage's rules, with nothing that needs a page, so tools/test_torque.mjs can test them.
const pad2 = (n) => String(n).padStart(2, '0');
const hhmm = (minutes) => `${pad2(Math.floor(minutes / 60))}:${pad2(minutes % 60)}`;
const dateKey = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;

// Bigger cars cost more; prices end in 9 like the printed ones
const SIZE_FACTOR = { small: 1, family: 1.15, large: 1.35 };
const sizedPrice = (base, size) => (size === 'small' ? base : Math.round((base * SIZE_FACTOR[size]) / 5) * 5 - 1);

// A calendar file for a booking. day is yyyy-mm-dd, slot is minutes from midnight, and the drop-off is blocked out for half an hour.
const icsEscape = (text) => text.replace(/[\\,;]/g, (c) => `\\${c}`);
const bookingCalendar = ({ ref, car, day, slot }) => {
  const stamp = (minutes) => `${day.replaceAll('-', '')}T${hhmm(minutes).replace(':', '')}00`;
  return ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Torque and Thunder//Demo//EN', 'BEGIN:VEVENT',
    `UID:${ref}@torque-thunder.example`, `DTSTAMP:${stamp(slot)}`, `DTSTART:${stamp(slot)}`, `DTEND:${stamp(slot + 30)}`,
    `SUMMARY:${icsEscape(`Drop off ${car} at Torque & Thunder`)}`, `DESCRIPTION:${icsEscape(`Job number ${ref}. Demo booking.`)}`,
    'END:VEVENT', 'END:VCALENDAR', ''].join('\r\n');
};
