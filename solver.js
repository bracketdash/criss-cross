/* Criss-Cross: the rules, the solver, and the next step with its reason. Works on the page and in Node.
   Signs are listed row 1 (2), between rows 1 and 2 (3), row 2 (2), between rows 2 and 3 (3), row 3 (2),
   as + - X /. Totals are the three rows, then the three columns. */
(function (root) {
  "use strict";

  const ops = {
    "+": (a, b) => a + b,
    "-": (a, b) => a - b,
    X: (a, b) => a * b,
    "/": (a, b) => a / b,
  };

  /** The six problems: their squares, their two signs and what they're called, in the order of the totals. */
  const LINES = [
    { at: [0, 1, 2], signs: [0, 1], name: "row 1" },
    { at: [3, 4, 5], signs: [5, 6], name: "row 2" },
    { at: [6, 7, 8], signs: [10, 11], name: "row 3" },
    { at: [0, 3, 6], signs: [2, 7], name: "column 1" },
    { at: [1, 4, 7], signs: [3, 8], name: "column 2" },
    { at: [2, 5, 8], signs: [4, 9], name: "column 3" },
  ];

  /** Does problem k come out right with these three numbers? Worked left to right (or top to bottom), through fractions if need be. */
  function works(k, signs, totals, [a, b, c]) {
    const [x, y] = LINES[k].signs;
    return Math.abs(ops[signs[y]](ops[signs[x]](a, b), c) - totals[k]) < 1e-9;
  }

  const fitsAllClues = (signs, totals, grid) => LINES.every(({ at }, k) => works(k, signs, totals, at.map((i) => grid[i])));

  const DIGITS = [1, 2, 3, 4, 5, 6, 7, 8, 9];

  /** Every way to put three different numbers in each problem. */
  const triples = (signs, totals) => LINES.map((_, k) => DIGITS.flatMap((a) => DIGITS.flatMap((b) =>
    DIGITS.filter((c) => a !== b && c !== a && c !== b && works(k, signs, totals, [a, b, c])).map((c) => [a, b, c]))));

  /** Up to `limit` answers, each the nine numbers row by row. */
  function solveAll(signs, totals, limit = 2) {
    const [one, two, three] = triples(signs, totals), found = [];
    for (const a of one) for (const b of two) {
      if (b.some((v) => a.includes(v))) continue;
      for (const c of three) {
        if (c.some((v) => a.includes(v) || b.includes(v))) continue;
        const grid = [...a, ...b, ...c];
        if (fitsAllClues(signs, totals, grid)) found.push(grid);
        if (found.length >= limit) return found;
      }
    }
    return found;
  }

  const solve = (signs, totals) => solveAll(signs, totals, 1)[0] || null;

  /**
   * The next number to show someone solving a step at a time: { i, v, why }, or null if the
   * grid is full. `known` has the numbers so far (0 for blank) and `answer` all nine. Each
   * problem keeps the sets of three that still fit it, and the first square that leaves with
   * one number, or number with one square, is next. If there's none, it's the square with
   * the fewest numbers left, and `why` is empty.
   */
  function next(signs, totals, known, answer) {
    if (known.every(Boolean)) return null;
    let left = triples(signs, totals);
    const can = known.map((v) => (v ? [v] : DIGITS.filter((d) => !known.includes(d))));
    for (let changed = true; changed; ) {
      changed = false;
      for (let k = 0; k < 6; k++) {
        const { at, name } = LINES[k];
        left[k] = left[k].filter((t) => t.every((v, j) => can[at[j]].includes(v)));
        at.forEach((i, j) => {
          const now = can[i].filter((v) => left[k].some((t) => t[j] === v));
          if (now.length < can[i].length) { can[i] = now; changed = true; }
        });
        const i = at.find((x) => !known[x] && can[x].length === 1);
        if (i !== undefined) return { i, v: can[i][0], why: `It's the only number left that can make ${name} come to ${totals[k]}.` };
      }
      for (const d of DIGITS) {
        const homes = can.flatMap((c, i) => (c.includes(d) ? [i] : []));
        if (homes.length === 1 && !known[homes[0]]) return { i: homes[0], v: d, why: `It's the only square ${d} can go in.` };
      }
    }
    let best = -1;
    can.forEach((c, i) => { if (!known[i] && (best < 0 || c.length < can[best].length)) best = i; });
    return { i: best, v: answer[best], why: "" };
  }

  /** What a typed sign means: + - X / or "". */
  function readSign(text) {
    const c = text.slice(-1);
    return c === "+" ? "+" : "-−–".includes(c) && c ? "-" : "*xX×".includes(c) && c ? "X" : "\\/%÷:".includes(c) && c ? "/" : "";
  }

  const api = { readSign, LINES, works, fitsAllClues, solve, solveAll, next };
  if (typeof module !== "undefined" && module.exports) module.exports = api;
  else root.CrissCrossSolver = api;
})(typeof window !== "undefined" ? window : this);
