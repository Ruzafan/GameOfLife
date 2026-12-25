// N-Queens: place n queens on an n×n board so that none attack each other.
// A board is an array where queens[row] = column.
(function (root) {
  const attacks = ([r1, c1], [r2, c2]) =>
    r1 === r2 || c1 === c2 || Math.abs(r1 - r2) === Math.abs(c1 - c2);

  // Backtracking search that yields every move, so it can be animated.
  function* search(n) {
    const queens = [];
    function* place(row) {
      if (row === n) {
        yield { type: 'solution', queens: [...queens] };
        return;
      }
      for (let col = 0; col < n; col++) {
        if (queens.some((c, r) => attacks([r, c], [row, col]))) continue;
        queens.push(col);
        yield { type: 'place', queens: [...queens] };
        yield* place(row + 1);
        queens.pop();
        yield { type: 'remove', queens: [...queens] };
      }
    }
    yield* place(0);
  }

  // Fast bitmask count of all solutions.
  function count(n) {
    const full = (1 << n) - 1;
    const go = (cols, left, right) => {
      if (cols === full) return 1;
      let free = full & ~(cols | left | right), total = 0;
      while (free) {
        const bit = free & -free;
        free -= bit;
        total += go(cols | bit, (left | bit) << 1, (right | bit) >> 1);
      }
      return total;
    };
    return go(0, 0, 0);
  }

  const api = { attacks, search, count };
  if (typeof module !== 'undefined') module.exports = api;
  else root.Queens = api;
})(this);
