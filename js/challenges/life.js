(function () {
  const { key, parse, parseRule, step } = Life;

  // Patterns in plain text: "O" is alive.
  const PATTERNS = {
    Glider: ['.O.', '..O', 'OOO'],
    Blinker: ['OOO'],
    'R-pentomino': ['.OO', 'OO.', '.O.'],
    Pulsar: [
      '..OOO...OOO..', '.............', 'O....O.O....O', 'O....O.O....O', 'O....O.O....O',
      '..OOO...OOO..', '.............', '..OOO...OOO..', 'O....O.O....O', 'O....O.O....O',
      'O....O.O....O', '.............', '..OOO...OOO..',
    ],
    'Gosper glider gun': [
      '........................O...........', '......................O.O...........',
      '............OO......OO............OO', '...........O...O....OO............OO',
      'OO........O.....O...OO..............', 'OO........O...O.OO....O.O...........',
      '..........O.....O.......O...........', '...........O...O....................',
      '............OO......................',
    ],
  };

  function mount({ board, controls, status, config }) {
    const fixed = config.edges !== 'unbounded';
    const rule = parseRule(config.rule) || parseRule('B3/S23');
    const size = config.cellSize;
    const options = fixed
      ? { rule, width: config.width, height: config.height, wrap: config.edges === 'wrap' }
      : { rule };

    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-label', 'Game of Life board. Tap to toggle cells, drag to draw.');
    canvas.className = 'life';
    board.append(canvas);
    const ctx = canvas.getContext('2d');

    let live = new Set();
    let generation = 0;
    let timer = null;

    // Board cell -> screen offset. A fixed board is centred; an unbounded one has (0,0) mid-screen.
    const origin = () => {
      const w = canvas.clientWidth, h = canvas.clientHeight;
      return fixed
        ? [Math.floor((w - config.width * size) / 2), Math.floor((h - config.height * size) / 2)]
        : [Math.floor(w / size / 2) * size, Math.floor(h / size / 2) * size];
    };
    // Range of cells currently in view (the whole board when fixed).
    const view = () => {
      if (fixed) return [0, 0, config.width, config.height];
      const [ox, oy] = origin();
      return [-ox / size, -oy / size,
        Math.ceil(canvas.clientWidth / size), Math.ceil(canvas.clientHeight / size)];
    };

    function draw() {
      const ratio = window.devicePixelRatio || 1;
      const w = canvas.clientWidth, h = canvas.clientHeight;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      const [ox, oy] = origin();
      const [x0, y0, cols, rows] = view();
      ctx.fillStyle = '#161a30';
      ctx.fillRect(ox + x0 * size, oy + y0 * size, cols * size, rows * size);
      if (size >= 8) {
        ctx.fillStyle = '#2a3052';
        for (let x = 0; x <= cols; x++) ctx.fillRect(ox + (x0 + x) * size, oy + y0 * size, 1, rows * size);
        for (let y = 0; y <= rows; y++) ctx.fillRect(ox + x0 * size, oy + (y0 + y) * size, cols * size, 1);
      }
      ctx.fillStyle = '#7cf29a';
      for (const cell of live) {
        const [x, y] = parse(cell);
        ctx.fillRect(ox + x * size + 1, oy + y * size + 1, size - 1, size - 1);
      }
      status.textContent = `Generation ${generation} · Alive ${live.size}`;
    }

    const playButton = UI.button(controls, 'Play', () => (timer ? pause() : play()));
    function pause() {
      clearInterval(timer);
      timer = null;
      playButton.textContent = 'Play';
    }
    function tick() {
      live = step(live, options);
      generation++;
      if (!live.size) pause();
      draw();
    }
    function play() {
      timer = setInterval(tick, 1000 / config.speed);
      playButton.textContent = 'Pause';
    }
    function reset(cells = new Set()) {
      pause();
      live = cells;
      generation = 0;
      draw();
    }

    function load(name) {
      const lines = PATTERNS[name];
      const left = (fixed ? Math.floor(config.width / 2) : 0) - Math.floor(lines[0].length / 2);
      const top = (fixed ? Math.floor(config.height / 2) : 0) - Math.floor(lines.length / 2);
      const cells = new Set();
      lines.forEach((line, y) => [...line].forEach((c, x) => {
        const cx = x + left, cy = y + top;
        const inside = !fixed || (cx >= 0 && cy >= 0 && cx < config.width && cy < config.height);
        if (c === 'O' && inside) cells.add(key(cx, cy));
      }));
      reset(cells);
    }

    UI.button(controls, 'Step', () => { pause(); tick(); });
    UI.button(controls, 'Random', () => {
      const [x0, y0, cols, rows] = view();
      const cells = new Set();
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (Math.random() * 100 < config.density) cells.add(key(x0 + x, y0 + y));
        }
      }
      reset(cells);
    });
    UI.button(controls, 'Clear', () => reset());
    UI.select(controls, 'Pattern', Object.keys(PATTERNS), load);

    // Drawing: the first cell touched decides whether the drag paints or erases.
    let painting = null;
    const paint = (e, start) => {
      const box = canvas.getBoundingClientRect();
      const [ox, oy] = origin();
      const x = Math.floor((e.clientX - box.left - ox) / size);
      const y = Math.floor((e.clientY - box.top - oy) / size);
      if (fixed && (x < 0 || y < 0 || x >= config.width || y >= config.height)) return;
      const cell = key(x, y);
      if (start) painting = !live.has(cell);
      if (painting) live.add(cell); else live.delete(cell);
      draw();
    };
    canvas.addEventListener('pointerdown', (e) => { canvas.setPointerCapture(e.pointerId); paint(e, true); });
    canvas.addEventListener('pointermove', (e) => { if (painting !== null) paint(e, false); });
    canvas.addEventListener('pointerup', () => { painting = null; });
    canvas.addEventListener('pointercancel', () => { painting = null; });

    const observer = new ResizeObserver(draw);
    observer.observe(canvas);
    load('Glider');

    return () => { pause(); observer.disconnect(); };
  }

  Challenges.register({
    id: 'life',
    title: 'Game of Life',
    description: "Conway's cellular automaton.",
    settings: [
      { key: 'edges', label: 'Board', type: 'select', default: 'unbounded',
        options: [['unbounded', 'Unbounded'], ['walls', 'Fixed, with walls'], ['wrap', 'Fixed, wrapping']] },
      { key: 'width', label: 'Width (fixed board)', type: 'number', min: 5, max: 200, default: 30 },
      { key: 'height', label: 'Height (fixed board)', type: 'number', min: 5, max: 200, default: 30 },
      { key: 'cellSize', label: 'Cell size (px)', type: 'number', min: 4, max: 40, default: 10 },
      { key: 'speed', label: 'Generations per second', type: 'number', min: 1, max: 60, default: 10 },
      { key: 'density', label: 'Random fill (%)', type: 'number', min: 1, max: 100, default: 25 },
      { key: 'rule', label: 'Rule', type: 'text', default: 'B3/S23',
        validate: (value) => parseRule(value) !== null },
    ],
    mount,
  });
})();
