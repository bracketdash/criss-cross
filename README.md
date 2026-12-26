# Criss-Cross

Fills in a Criss-Cross number grid: the numbers 1 to 9 that make every row and column come out to its total.

Play it by hand, get the next step with its reason, or put in a puzzle from somewhere else and see the answer.

1. Go here: https://bracketdash.github.io/criss-cross/
2. There's a puzzle waiting. Tap a square, then a number; × empties it. With **Notes** on, a number goes in small, for what a square could be. Each problem is worked strictly left to right (or top to bottom), not times-first, as these puzzles are: 2 + 3 × 4 is 20. A step along the way can be a fraction. The page says so when you've solved it. Undo takes back a move, *Start over* clears yours, and *New puzzle* brings another, one with exactly one answer.
3. Stuck? *Show one number* gives the next number that can be worked out from what's on the board, and how. If something you put in isn't right, it takes that off first. **Solve** shows the whole answer.
4. **Auto** keeps showing numbers until it's solved. Turn on *Auto goes on to another puzzle* to keep it going, and use the arrow at the top right to speed it up.
5. Turn off *Show hints* to play without any of that. Auto is still there for watching.
6. To copy in a puzzle from a book or a newspaper, pick **Set up**. Type the signs between the squares and the six totals. A sign can be typed as + − × ÷, or with the keyboard's - * x / or %. No total can be more than 504 (9 × 8 × 7). Then pick **Play** to work it out yourself, or tap **Solve**. If it has more than one answer, it shows one and says so; if it has none, the bar turns red.

What the puzzle gives can't be changed while you play, and what the solver shows is in a different color from what you put in. It's all saved in your browser.

## How it works

Each row has at most 504 ways to hold three different numbers, and its total rules out nearly all of them. So the solver lists the ways that work for each row, then tries them together until one makes the columns come out too. That takes a few milliseconds.

Showing one step at a time uses the kind of reasoning you'd use by hand: a square with only one number left that can make its row or column come out, or a number with only one square left to go in. When neither settles anything, it takes the likeliest place to look from the answer and says that one is harder to see.

## Built with

[Playset](https://bracketdash.github.io/playset/) draws the page: its stylesheet, the Auto button, the status bar, the help window and the light / dark / system switch. Its utils plugin saves the game with its Undo steps and picks a random puzzle. All of it loads from jsDelivr, and the switch for how fast Auto goes comes from [Hatchlings](https://github.com/bracketdash/hatchlings), so the folder is just the page, `app.js` (the page's code), `play.js` (the moves, hints, Undo and saving, the same in all nine of these puzzle pages), `solver.js` (the rules and the solver), `puzzles.js` (the puzzles) and `styles.css`. Open `index.html` straight from disk, or see it live.

Tests: `npm install`, then `npm test`. `tests/solver.test.js` checks the solving (strictly left to right, through fractions), the signs you can type, and that each puzzle in `puzzles.js` has exactly one answer and can be shown a step at a time to the end. `tests/page.test.js` checks that `index.html` asks for the newest copy of each file. Run `npm run stamp` after changing one, so nobody's browser mixes the new page with an old file it had saved.
