const test = require('node:test');
const assert = require('node:assert');
const { attacks, search, count } = require('../js/core/queens.js');

test('counts match the known sequence', () => {
  assert.deepStrictEqual([1, 2, 3, 4, 5, 6, 7, 8].map(count), [1, 0, 0, 2, 10, 4, 40, 92]);
});

test('every solution found by the search is valid', () => {
  const solutions = [...search(6)].filter((m) => m.type === 'solution');
  assert.strictEqual(solutions.length, 4);
  for (const { queens } of solutions) {
    queens.forEach((c, r) => queens.forEach((c2, r2) => {
      if (r !== r2) assert.ok(!attacks([r, c], [r2, c2]));
    }));
  }
});
