// Smoke tests for pure helpers — no database needed.
// Run: npm test   (node --test tests/)
const test = require('node:test');
const assert = require('node:assert');
const { localDate, addDays, range } = require('../src/utils/stats');
const { gardenState, PLANTS } = require('../src/utils/garden');
const { localPredictions, localCoachAdvice } = require('../src/utils/ai');

test('date helpers', () => {
  assert.equal(addDays('2026-11-18', 1), '2026-11-19');
  assert.equal(addDays('2026-01-31', 1), '2026-02-01');
  assert.deepEqual(range('2026-11-01', '2026-11-03'), ['2026-11-01', '2026-11-02', '2026-11-03']);
  assert.match(localDate(), /^\d{4}-\d{2}-\d{2}$/);
});

test('garden grows with completions and never loses a stage below seed', () => {
  const fresh = gardenState(0, 0);
  assert.equal(fresh.currentStage, 'Seed');
  assert.equal(fresh.plants.length, PLANTS.length);
  const grown = gardenState(25, 5);
  assert.notEqual(grown.currentStage, 'Seed');
  assert.ok(grown.plants.some(p => p.unlocked));
});

test('local AI helpers label predictions as estimates', () => {
  const summary = { dailyPercent: 40, weeklyAvgPercent: 45, bestDay: { day: 'Monday', percent: 80 }, missedHabits: [{ name: 'Coding', missed: 5 }] };
  const p = localPredictions(summary);
  assert.equal(p.type, 'estimate');
  assert.ok(p.suggestion.includes('Coding'));
  assert.ok(localCoachAdvice(summary).length > 0);
});
