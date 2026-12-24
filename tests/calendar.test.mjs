import test from 'node:test';
import assert from 'node:assert/strict';
import { calendarConfig, MONTH_NAMES, isLeapYear, daysInMonth, daysInYear, dayOfYear, shiftDate, weekdayOf, moonPhase, normalizeEvents, eventOnDate, eventsOnDate, eventSecondOfDay, validDate, ROUND_SECONDS, roundsToSeconds } from '../.local-tests/compiled/engine/calendar/calendar.js';
test('config: 12 meses com os nomes do mundo, 365 dias (366 bissexto), semana de 7', () => {
  const c = calendarConfig();
  assert.equal(c.months.values.length, 12); assert.equal(c.months.values[0].name, 'Mês da Morada'); assert.equal(c.months.values[11].name, 'Mês do Ferreiro');
  assert.equal(c.months.values.reduce((s, m) => s + m.days, 0), 365); assert.equal(c.months.values.reduce((s, m) => s + (m.leapDays ?? m.days), 0), 366);
  assert.equal(c.days.values.length, 7); assert.equal(c.days.hoursPerDay, 24); assert.deepEqual(c.years.leapYear, { leapStart: 8, leapInterval: 4 });
  assert.equal(MONTH_NAMES.length, 12);
});
test('bissexto igual ao Foundry (a partir do ano 8, de 4 em 4)', () => {
  assert.equal(isLeapYear(7), false); assert.equal(isLeapYear(8), true); assert.equal(isLeapYear(12), true); assert.equal(isLeapYear(10), false); assert.equal(isLeapYear(0), false);
  assert.equal(daysInMonth(8, 2), 29); assert.equal(daysInMonth(9, 2), 28); assert.equal(daysInYear(8), 366); assert.equal(daysInYear(9), 365);
});
test('dia do ano e validação de datas', () => {
  assert.equal(dayOfYear({ year: 9, month: 1, day: 1 }), 0); assert.equal(dayOfYear({ year: 9, month: 3, day: 1 }), 59); assert.equal(dayOfYear({ year: 8, month: 3, day: 1 }), 60); assert.equal(dayOfYear({ year: 9, month: 12, day: 31 }), 364);
  assert.equal(validDate({ year: 9, month: 2, day: 29 }), false); assert.equal(validDate({ year: 8, month: 2, day: 29 }), true); assert.equal(validDate({ year: 8, month: 13, day: 1 }), false);
});
test('somar meses e anos mantém o dia dentro do mês de chegada', () => {
  assert.deepEqual(shiftDate({ year: 9, month: 1, day: 31 }, 'month', 1), { year: 9, month: 2, day: 28 });
  assert.deepEqual(shiftDate({ year: 7, month: 1, day: 31 }, 'month', 1), { year: 7, month: 2, day: 28 });
  assert.deepEqual(shiftDate({ year: 8, month: 1, day: 31 }, 'month', 1), { year: 8, month: 2, day: 29 });
  assert.deepEqual(shiftDate({ year: 9, month: 12, day: 15 }, 'month', 1), { year: 10, month: 1, day: 15 });
  assert.deepEqual(shiftDate({ year: 9, month: 1, day: 15 }, 'month', -1), { year: 8, month: 12, day: 15 });
  assert.deepEqual(shiftDate({ year: 8, month: 2, day: 29 }, 'year', 1), { year: 9, month: 2, day: 28 });
  assert.deepEqual(shiftDate({ year: 9, month: 6, day: 10 }, 'month', 25), { year: 11, month: 7, day: 10 });
});
test('dia da semana: o dia 0 é segunda e anda de 1 em 1; passa de um ano ao outro', () => {
  assert.equal(weekdayOf({ year: 0, month: 1, day: 1 }), 0); assert.equal(weekdayOf({ year: 0, month: 1, day: 8 }), 0); assert.equal(weekdayOf({ year: 0, month: 1, day: 3 }), 2);
  assert.equal(weekdayOf({ year: 1, month: 1, day: 1 }), 365 % 7);   // 1 ano comum
  assert.equal(weekdayOf({ year: 9, month: 1, day: 1 }), (9 * 365 + 1) % 7);   // 1 bissexto (ano 8) antes do ano 9
});
test('luas: lua nova no início, cheia na metade, ciclo de ~29,5 dias', () => {
  assert.equal(moonPhase(0).name, 'Lua Nova'); assert.equal(moonPhase(14.765 * 86400).name, 'Lua Cheia');
  assert.ok(moonPhase(14.765 * 86400).illumination > 0.99); assert.ok(moonPhase(0).illumination < 0.01);
  assert.equal(moonPhase(7.4 * 86400).name, 'Quarto Crescente'); assert.equal(moonPhase(22.1 * 86400).name, 'Quarto Minguante');
  assert.equal(moonPhase(29.53 * 86400).name, 'Lua Nova'); assert.equal(moonPhase(-1 * 86400).name, 'Lua Nova');
});
test('eventos: validação, repetição anual, dia 29/02 e segredo', () => {
  const ev = normalizeEvents([{ id: 'a', title: ' Festa ', notes: 'x', year: null, month: 2, day: 29, time: '18:30', secret: false }, { id: 'b', title: 'Segredo', year: 9, month: 3, day: 5, secret: true },
    { id: 'c', title: '', month: 1, day: 1 }, { id: 'd', title: 'Ruim', month: 13, day: 1 }, { id: 'e', title: 'Hora ruim', month: 1, day: 1, time: '25:00' }, null, 'x']);
  assert.equal(ev.length, 3); assert.equal(ev[0].title, 'Festa'); assert.equal(ev[2].time, '');
  assert.equal(eventOnDate(ev[0], { year: 8, month: 2, day: 29 }), true); assert.equal(eventOnDate(ev[0], { year: 9, month: 2, day: 28 }), true); assert.equal(eventOnDate(ev[0], { year: 9, month: 2, day: 27 }), false);
  assert.equal(eventsOnDate(ev, { year: 9, month: 3, day: 5 }, false).length, 0); assert.equal(eventsOnDate(ev, { year: 9, month: 3, day: 5 }, true).length, 1); assert.equal(eventsOnDate(ev, { year: 10, month: 3, day: 5 }, true).length, 0);
  assert.equal(eventSecondOfDay(ev[0]), 18 * 3600 + 30 * 60); assert.equal(eventSecondOfDay(ev[1]), 0);
});
test('rodada de combate = 6 segundos', () => { assert.equal(ROUND_SECONDS, 6); assert.equal(roundsToSeconds(10), 60); });
