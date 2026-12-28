// Run with: node --test tests/*.test.mjs
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import vm from 'node:vm';

// The garage's files are plain browser scripts, so they run here the same way: one after another, sharing a scope
const context = vm.createContext({});
for (const file of ['logic.js', 'cars.js']) vm.runInContext(readFileSync(new URL(`../${file}`, import.meta.url), 'utf8'), context);
const { hhmm, sizedPrice, checkCar, bookingCalendar } = vm.runInContext('({ hhmm, sizedPrice, checkCar, bookingCalendar })', context);

test('prices scale with the size of the car', () => {
  assert.equal(sizedPrice(149, 'small'), 149);
  assert.equal(sizedPrice(120, 'family'), 139);
  assert.equal(sizedPrice(120, 'large'), 159);
});

test('times read as a clock', () => {
  assert.equal(hhmm(570), '09:30');
  assert.equal(hhmm(1140), '19:00');
});

test('a typed car finds its size, however it is spelled', () => {
  assert.equal(checkCar('Ford Focus').size, 'family');
  assert.equal(checkCar('ford-focus').size, 'family');
  assert.equal(checkCar('Land Rover Defender').size, 'large');
});

test('cars that can not be priced say why', () => {
  assert.ok(checkCar('').error);
  assert.match(checkCar('Ford').error, /Which Ford/);
  assert.ok(checkCar('Zzzz Qqqq').error);
  assert.equal(checkCar('Ford Imaginary').unknown, true);
});

test('the calendar file has the right time and safe text', () => {
  const ics = bookingCalendar({ ref: 'TT-1234', car: 'Ford Focus, blue', day: '2026-11-09', slot: 570 });
  assert.match(ics, /DTSTART:20261109T093000\r\n/);
  assert.match(ics, /DTEND:20261109T100000\r\n/);
  assert.match(ics, /Ford Focus\\, blue/);
});
