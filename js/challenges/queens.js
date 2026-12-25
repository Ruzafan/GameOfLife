(function () {
  const { attacks, search, count } = Queens;

  function mount({ board, controls, status, config }) {
    const n = config.size;
    const grid = document.createElement('div');
    grid.className = 'queens';
    grid.style.setProperty('--n', n);
    board.append(grid);

    let queens = []; // [row, col] pairs
    let moves = search(n);
    let steps = 0, found = 0, timer = null, total = '';

    const cells = [];
    for (let row = 0; row < n; row++) {
      for (let col = 0; col < n; col++) {
        const cell = document.createElement('button');
        cell.className = (row + col) % 2 ? 'dark' : 'light';
        cell.setAttribute('aria-label', `Row ${row + 1}, column ${col + 1}`);
        cell.onclick = () => toggle(row, col);
        grid.append(cell);
        cells.push(cell);
      }
    }

    function draw(message) {
      const bad = new Set();
      queens.forEach((a, i) => queens.forEach((b, j) => {
        if (i !== j && attacks(a, b)) bad.add(i);
      }));
      cells.forEach((cell) => { cell.textContent = ''; cell.classList.remove('conflict'); });
      queens.forEach(([row, col], i) => {
        const cell = cells[row * n + col];
        cell.textContent = '♛';
        cell.classList.toggle('conflict', bad.has(i));
      });
      const solved = queens.length === n && !bad.size;
      status.textContent = [
        message || (solved ? 'Solved!' : `Queens ${queens.length}/${n} · Conflicts ${bad.size}`),
        steps ? `Steps ${steps}` : '',
        total,
      ].filter(Boolean).join(' · ');
    }

    const solveButton = UI.button(controls, 'Animate', () => (timer ? pause() : play()));
    function pause() {
      clearInterval(timer);
      timer = null;
      solveButton.textContent = 'Animate';
    }
    // Advances the search by one move; returns false once a solution or the end is reached.
    function advance() {
      const { value, done } = moves.next();
      if (done) {
        moves = search(n);
        steps = 0;
        const none = found === 0;
        found = 0;
        draw(none ? 'No solution for this size' : 'All solutions shown');
        return false;
      }
      steps++;
      queens = value.queens.map((col, row) => [row, col]);
      if (value.type !== 'solution') return true;
      found++;
      draw(`Solution ${found}`);
      return false;
    }
    function play() {
      solveButton.textContent = 'Pause';
      timer = setInterval(() => (advance() ? draw() : pause()), 1000 / config.speed);
    }
    function reset() {
      pause();
      queens = [];
      moves = search(n);
      steps = 0;
      found = 0;
      draw();
    }
    // Manual play. Touching the board restarts the automatic search.
    function toggle(row, col) {
      pause();
      moves = search(n);
      steps = 0;
      found = 0;
      const i = queens.findIndex(([r, c]) => r === row && c === col);
      if (i >= 0) queens.splice(i, 1);
      else queens.push([row, col]);
      draw();
    }

    UI.button(controls, 'Step', () => { pause(); if (advance()) draw(); });
    UI.button(controls, 'Next solution', () => { pause(); while (advance()); });
    UI.button(controls, 'Count all', () => {
      total = n > 14 ? 'Counting is limited to size 14' : `Total solutions ${count(n)}`;
      draw();
    });
    UI.button(controls, 'Clear', reset);
    draw();

    return pause;
  }

  Challenges.register({
    id: 'queens',
    title: 'N-Queens',
    description: 'Place N queens so that none attack each other. Tap squares to try it yourself.',
    settings: [
      { key: 'size', label: 'Board size (N)', type: 'number', min: 1, max: 20, default: 8 },
      { key: 'speed', label: 'Moves per second', type: 'number', min: 1, max: 100, default: 10 },
    ],
    mount,
  });
})();
