const test = require('node:test');
const assert = require('node:assert');
const { key, parseRule, step } = require('../js/core/life.js');

const set = (cells) => new Set(cells.map(([x, y]) => key(x, y)));
const run = (live, n) => { for (let i = 0; i < n; i++) live = step(live); return live; };
const same = (a, b) => assert.deepStrictEqual([...a].sort(), [...b].sort());

test('a lonely cell dies', () => same(step(set([[0, 0]])), []));

test('block is a still life', () => {
  const block = set([[0, 0], [1, 0], [0, 1], [1, 1]]);
  same(step(block), block);
});

test('blinker oscillates with period 2', () => {
  const blinker = set([[-1, 0], [0, 0], [1, 0]]);
  same(step(blinker), set([[0, -1], [0, 0], [0, 1]]));
  same(run(blinker, 2), blinker);
});

test('glider moves one cell diagonally every 4 generations', () => {
  const glider = [[1, 0], [2, 1], [0, 2], [1, 2], [2, 2]];
  same(run(set(glider), 4), set(glider.map(([x, y]) => [x + 1, y + 1])));
});

test('walls cut the edges and wrapping joins them', () => {
  const edge = set([[0, 0], [0, 1], [0, 2]]);
  same(step(edge, { width: 5, height: 5 }), set([[0, 1], [1, 1]]));
  same(step(edge, { width: 5, height: 5, wrap: true }), set([[4, 1], [0, 1], [1, 1]]));
});

test('custom rules are parsed and applied', () => {
  assert.strictEqual(parseRule('nonsense'), null);
  assert.strictEqual(parseRule('B0/S'), null);
  same(step(set([[0, 0]]), { rule: parseRule('B3/S0') }), set([[0, 0]]));
});
