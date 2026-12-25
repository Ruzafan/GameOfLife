# GameOfLife

Conway's Game of Life in the browser. Plain HTML, CSS and JavaScript, no dependencies or build step.

## Run

Open `index.html` in a browser.

## Features

- Play, pause and single step, with adjustable speed and zoom
- Draw or erase cells with mouse or touch
- Preset patterns and random fill
- Unbounded board (only live cells are stored)

## Rules

- A live cell with 2 or 3 live neighbours survives.
- A dead cell with exactly 3 live neighbours becomes alive.
- Every other cell is dead in the next generation.

## Tests

    node --test
