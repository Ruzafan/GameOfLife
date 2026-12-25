const { key, parse, step } = Life;
const $ = (id) => document.getElementById(id);
const canvas = $('board');
const ctx = canvas.getContext('2d');

// Patterns in plain text: "O" is alive.
const PATTERNS = {
  glider: ['.O.', '..O', 'OOO'],
  blinker: ['OOO'],
  rpentomino: ['.OO', 'OO.', '.O.'],
  pulsar: [
    '..OOO...OOO..', '.............', 'O....O.O....O', 'O....O.O....O', 'O....O.O....O',
    '..OOO...OOO..', '.............', '..OOO...OOO..', 'O....O.O....O', 'O....O.O....O',
    'O....O.O....O', '.............', '..OOO...OOO..',
  ],
  gun: [
    '........................O...........',
    '......................O.O...........',
    '............OO......OO............OO',
    '...........O...O....OO............OO',
    'OO........O.....O...OO..............',
    'OO........O...O.OO....O.O...........',
    '..........O.....O.......O...........',
    '...........O...O....................',
    '............OO......................',
  ],
};

let live = new Set();
let generation = 0;
let timer = null;
let size = 12; // cell size in CSS pixels; board cell (0,0) sits at the centre

const cols = () => Math.ceil(canvas.clientWidth / size);
const rows = () => Math.ceil(canvas.clientHeight / size);
const originX = () => Math.floor(cols() / 2);
const originY = () => Math.floor(rows() / 2);

function draw() {
  const ratio = window.devicePixelRatio || 1;
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (canvas.width !== Math.round(w * ratio) || canvas.height !== Math.round(h * ratio)) {
    canvas.width = Math.round(w * ratio);
    canvas.height = Math.round(h * ratio);
  }
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.fillStyle = '#161a30';
  ctx.fillRect(0, 0, w, h);

  if (size >= 8) {
    ctx.fillStyle = '#232844';
    for (let x = 0; x < w; x += size) ctx.fillRect(x, 0, 1, h);
    for (let y = 0; y < h; y += size) ctx.fillRect(0, y, w, 1);
  }

  ctx.fillStyle = '#7cf29a';
  for (const cell of live) {
    const [x, y] = parse(cell);
    ctx.fillRect((x + originX()) * size + 1, (y + originY()) * size + 1, size - 1, size - 1);
  }
  $('generation').textContent = generation;
  $('population').textContent = live.size;
}

function tick() {
  live = step(live);
  generation++;
  draw();
  if (!live.size) pause();
}

function pause() {
  clearInterval(timer);
  timer = null;
  $('play').textContent = 'Play';
}

function play() {
  clearInterval(timer);
  timer = setInterval(tick, 1000 / Number($('speed').value));
  $('play').textContent = 'Pause';
}

function reset(cells = new Set()) {
  pause();
  live = cells;
  generation = 0;
  draw();
}

function load(name) {
  const rowsOfText = PATTERNS[name];
  const left = -Math.floor(rowsOfText[0].length / 2);
  const top = -Math.floor(rowsOfText.length / 2);
  const cells = new Set();
  rowsOfText.forEach((line, y) => [...line].forEach((c, x) => {
    if (c === 'O') cells.add(key(x + left, y + top));
  }));
  // Zoom out on narrow screens so the whole pattern is visible.
  size = Math.max(4, Math.min(12, Math.floor(canvas.clientWidth / (rowsOfText[0].length + 2))));
  $('zoom').value = size;
  reset(cells);
}

function randomise() {
  const cells = new Set();
  for (let y = 0; y < rows(); y++) {
    for (let x = 0; x < cols(); x++) {
      if (Math.random() < 0.25) cells.add(key(x - originX(), y - originY()));
    }
  }
  reset(cells);
}

// Drawing: the first cell touched decides whether the drag paints or erases.
let painting = null;
const cellAt = (e) => {
  const box = canvas.getBoundingClientRect();
  return key(
    Math.floor((e.clientX - box.left) / size) - originX(),
    Math.floor((e.clientY - box.top) / size) - originY(),
  );
};
const paint = (cell) => {
  if (painting) live.add(cell); else live.delete(cell);
  draw();
};
canvas.addEventListener('pointerdown', (e) => {
  canvas.setPointerCapture(e.pointerId);
  const cell = cellAt(e);
  painting = !live.has(cell);
  paint(cell);
});
canvas.addEventListener('pointermove', (e) => { if (painting !== null) paint(cellAt(e)); });
canvas.addEventListener('pointerup', () => { painting = null; });
canvas.addEventListener('pointercancel', () => { painting = null; });

$('play').onclick = () => (timer ? pause() : play());
$('step').onclick = () => { pause(); tick(); };
$('random').onclick = randomise;
$('clear').onclick = () => reset();
$('pattern').onchange = (e) => {
  load(e.target.value);
  e.target.value = ''; // so the same pattern can be picked again
};
$('speed').oninput = () => { if (timer) play(); };
$('zoom').oninput = (e) => { size = Number(e.target.value); draw(); };
new ResizeObserver(draw).observe(canvas);

load('glider');
