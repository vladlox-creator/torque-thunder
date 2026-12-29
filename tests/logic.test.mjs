// Run with: node --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

// The garage's files are plain browser scripts, so they run here the same way: one after another, sharing a scope
const context = vm.createContext({});
for (const file of ['logic.js', 'cars.js']) vm.runInContext(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), context);
const { hhmm, sizedPrice, checkCar, bookingCalendar, garageNow, hoursOn, openStatusText, motRenewal, readyText } = vm.runInContext('({ hhmm, sizedPrice, checkCar, bookingCalendar, garageNow, hoursOn, openStatusText, motRenewal, readyText })', context);

test('prices scale with the size of the car', () => {
  assert.equal(sizedPrice(149, 'small'), 149);
  assert.equal(sizedPrice(120, 'family'), 139);
  assert.equal(sizedPrice(120, 'large'), 159);
});

test('times read as a clock', () => {
  assert.equal(hhmm(570), '09:30');
  assert.equal(hhmm(1140), '19:00');
});

test('the clock on the wall is UK time, in winter and in summer', () => {
  assert.equal(garageNow(new Date('2026-12-28T17:30:00Z')).getHours(), 17);
  assert.equal(garageNow(new Date('2026-07-01T17:30:00Z')).getHours(), 18);
  assert.equal(garageNow(new Date('2026-06-30T23:30:00Z')).getDate(), 1); // already tomorrow in the UK
});

test('the garage says when it opens next, and skips Sundays and holidays', () => {
  assert.equal(openStatusText(new Date(2026, 11, 28, 10)), 'Open now · until 19:00'); // a Monday
  assert.equal(openStatusText(new Date(2026, 11, 28, 7)), 'Closed · opens today at 08:00');
  assert.equal(openStatusText(new Date(2026, 11, 28, 19)), 'Closed · opens tomorrow at 08:00');
  assert.equal(openStatusText(new Date(2026, 11, 24, 20)), 'Closed · opens Monday at 08:00'); // 25 and 26 are holidays, 27 is a Sunday
  assert.equal(openStatusText(new Date(2026, 11, 31, 20)), 'Closed · opens Saturday at 09:00');
  assert.equal(hoursOn(new Date(2027, 0, 1)), null);
});

test('a repair that does not fit in today is ready on the next open day', () => {
  assert.equal(readyText(120, new Date(2026, 11, 29, 10)), 'by 12:00 today'); // a Tuesday
  assert.equal(readyText(120, new Date(2026, 11, 29, 17)), 'tomorrow by 08:30');
  assert.equal(readyText(120, new Date(2026, 11, 29, 18, 45)), 'tomorrow by 10:00'); // work has stopped for today
  assert.equal(readyText(120, new Date(2027, 0, 2, 14)), 'Monday by 09:30'); // a Saturday
});

test('an MOT can be renewed a month minus a day early', () => {
  const today = new Date(2027, 3, 20);
  assert.equal(motRenewal('2027-05-15', today).from, '2027-04-16'); // the example on gov.uk
  assert.equal(motRenewal('2027-01-10', today).from, '2026-12-11'); // over the new year
  assert.equal(motRenewal('2027-03-31', today).from, '2027-03-01'); // February has no 31st
  assert.equal(motRenewal('2027-05-15', today).state, 'now');
  assert.equal(motRenewal('2027-04-20', today).state, 'now'); // the last day still counts
  assert.equal(motRenewal('2027-04-19', today).state, 'expired');
  assert.equal(motRenewal('2027-09-01', today).state, 'later');
});

test('a typed car finds its size, however it is spelled', () => {
  assert.equal(checkCar('Ford Focus').size, 'family');
  assert.equal(checkCar('ford-focus').size, 'family');
  assert.equal(checkCar('Land Rover Defender').size, 'large');
});

test('a model without its make is enough when only one make has it', () => {
  assert.equal(checkCar('Golf').make, 'Volkswagen');
  assert.equal(checkCar('focus ST').size, 'family');
  assert.equal(checkCar('Yaris Cross').size, 'family'); // not the smaller Yaris
  assert.ok(checkCar('Roadster').error); // Smart, Tesla and others
  assert.ok(checkCar('my old Golf').error);
});

test('cars that can not be priced say why', () => {
  assert.ok(checkCar('').error);
  assert.match(checkCar('Ford').error, /Which Ford/);
  assert.ok(checkCar('Zzzz Qqqq').error);
  assert.equal(checkCar('Ford Imaginary').unknown, true);
});

test('the calendar file has the right time and safe text', () => {
  const ics = bookingCalendar({ ref: 'TT-1234', car: 'Ford Focus, blue', day: '2026-11-09', slot: 570 }, new Date('2026-11-01T08:05:09.123Z'));
  assert.match(ics, /DTSTAMP:20261101T080509Z\r\n/); // when the file was made, always in UTC
  assert.match(ics, /DTSTART:20261109T093000\r\n/);
  assert.match(ics, /DTEND:20261109T100000\r\n/);
  assert.match(ics, /Ford Focus\\, blue/);
});
