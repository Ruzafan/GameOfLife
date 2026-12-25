// Conway's Game of Life on an unbounded board (rule B3/S23).
// Only live cells are stored, as "x,y" strings in a Set.
(function (root) {
  const key = (x, y) => `${x},${y}`;
  const parse = (k) => k.split(',').map(Number);

  function step(live) {
    const neighbours = new Map();
    for (const cell of live) {
      const [x, y] = parse(cell);
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          const k = key(x + dx, y + dy);
          neighbours.set(k, (neighbours.get(k) || 0) + 1);
        }
      }
    }
    const next = new Set();
    for (const [k, n] of neighbours) {
      if (n === 3 || (n === 2 && live.has(k))) next.add(k);
    }
    return next;
  }

  const api = { key, parse, step };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Life = api;
})(this);
