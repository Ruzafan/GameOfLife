// Conway's Game of Life. Only live cells are stored, as "x,y" strings in a Set.
(function (root) {
  const key = (x, y) => `${x},${y}`;
  const parse = (k) => k.split(',').map(Number);

  // "B3/S23" -> born with 3 neighbours, survives with 2 or 3.
  function parseRule(text) {
    const match = /^B([0-8]*)\/S([0-8]*)$/i.exec(String(text).trim());
    if (!match || match[1].includes('0')) return null; // B0 would fill an infinite board
    return { born: new Set([...match[1]].map(Number)), survive: new Set([...match[2]].map(Number)) };
  }

  // options.width/height limit the board (cells 0..width-1); options.wrap joins opposite edges.
  function step(live, options = {}) {
    const { rule = parseRule('B3/S23'), width, height, wrap = false } = options;
    const neighbours = new Map();
    for (const cell of live) {
      const [x, y] = parse(cell);
      if (!neighbours.has(cell)) neighbours.set(cell, 0); // so S0 rules work
      for (let dy = -1; dy <= 1; dy++) {
        for (let dx = -1; dx <= 1; dx++) {
          if (!dx && !dy) continue;
          let nx = x + dx, ny = y + dy;
          if (width && height) {
            if (wrap) {
              nx = (nx + width) % width;
              ny = (ny + height) % height;
            } else if (nx < 0 || ny < 0 || nx >= width || ny >= height) continue;
          }
          const k = key(nx, ny);
          neighbours.set(k, (neighbours.get(k) || 0) + 1);
        }
      }
    }
    const next = new Set();
    for (const [k, n] of neighbours) {
      if (live.has(k) ? rule.survive.has(n) : rule.born.has(n)) next.add(k);
    }
    return next;
  }

  const api = { key, parse, parseRule, step };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Life = api;
})(this);
