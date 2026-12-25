# Programming Challenges

Programming challenges you can play in the browser. Plain HTML, CSS and JavaScript, no dependencies or build step.

- **Game of Life**: unbounded, walled or wrapping board; size, speed, rule (e.g. `B36/S23`) and random density
- **N-Queens**: board size 1–20, animated backtracking, solution count (up to 14) and manual play

Settings are remembered in the browser. Open `index.html` to run it.

## Add a challenge

1. Put the logic, with no DOM code, in `js/core/<name>.js` and test it in `test/`.
2. In `js/challenges/<name>.js`, call `Challenges.register({ id, title, description, settings, mount })`.
   `mount({ board, controls, status, config })` draws the challenge and returns a cleanup function.
3. Add both scripts to `index.html`.

The settings form and navigation are generated automatically.

## Tests

    node --test
