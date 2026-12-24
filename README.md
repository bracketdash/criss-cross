# Criss-Cross Solver

Fills in a Criss-Cross number grid: the numbers 1 to 9 that make every row and column come out to its total.

1. Go here: https://bracketdash.github.io/criss-cross/
2. Type the signs between the squares and the six totals from your puzzle, or tap **random puzzle** to try one (**clear the grid** empties it again). A sign can be typed as + − × ÷, or with the keyboard's - * x / or %; the box shows the real sign. A square still to fill in has a dashed amber edge.
3. Once every sign and total is in, the bar under the grid pulses while it works, then the numbers fill in and the bar turns green. If no numbers fit, the bar turns red: check the clues for a typo.

Each problem is worked strictly left to right (or top to bottom), not times-first, as these puzzles are: 2 + 3 × 4 is 20. A step along the way can be a fraction. No total can be more than 504 (9 × 8 × 7). The signs and totals are saved in your browser.

## How it works

There are only 362,880 ways to put 1 to 9 in the nine squares, so the solver simply tries them in turn (by Heap's method, one swap at a time) until one fits all six problems. That takes a moment at most. It waits half a second after the last change before starting, so it never shows an answer to clues that have since changed.

## Built with

[Playset](https://bracketdash.github.io/playset/) draws the page: its stylesheet, the status bar, the help window and the light / dark / system switch. Its utils plugin saves the signs and totals and picks a random puzzle different from the last. All of it loads from jsDelivr, so the folder is just the page, `app.js` (the solver and the page's code), `puzzles.js` (the random puzzles) and `styles.css`. Open `index.html` straight from disk, or see it live.

Tests: `npm install`, then `npm test`. `tests/solver.test.js` checks the solving (strictly left to right, through fractions), the signs you can type, and that each puzzle in `puzzles.js` has exactly one answer. `tests/page.test.js` checks that `index.html` asks for the newest copy of each file. Run `npm run stamp` after changing one, so nobody's browser mixes the new page with an old file it had saved.
