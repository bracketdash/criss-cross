/* Criss-Cross: the page. The rules and the solver live in solver.js; Playset.puzzle has the moves, hints, Auto and saving. */
(() => {
  "use strict";
  const S = window.CrissCrossSolver;

  const boardEl = document.getElementById("board"), padEl = document.getElementById("pad");
  const squares = [...boardEl.querySelectorAll(".blank")];
  const signInputs = [...boardEl.querySelectorAll(".operator > input")];
  const totalInputs = [...boardEl.querySelectorAll(".solution > input")];

  // The boxes show the real signs; the solver works with + - X /.
  const SIGN = { "+": "+", "-": "−", X: "×", "/": "÷" };
  const NAMES = { "+": "add", "-": "subtract", X: "multiply", "/": "divide" };
  const MOST = 504; // 9 × 8 × 7

  /** What breaks a rule on sight: a number used twice, or a full row or column that comes out wrong. */
  function wrong(p, marks) {
    const bad = { squares: new Set(), totals: new Set() };
    marks.forEach((v, i) => { if (v && marks.indexOf(v) !== marks.lastIndexOf(v)) bad.squares.add(i); });
    S.LINES.forEach(({ at, signs }, k) => {
      const got = at.map((i) => marks[i]);
      if (got.every(Boolean) && signs.every((s) => p.signs[s]) && p.totals[k] !== "" && !S.works(k, p.signs, p.totals, got)) bad.totals.add(k);
    });
    return bad;
  }

  const full = (p) => p.signs.every(Boolean) && p.totals.every((t) => t !== "");

  function draw(page) {
    const p = page.puzzle, { setup } = page, marks = setup ? [] : page.marks, bad = wrong(p, marks);
    boardEl.classList.toggle("is-playing", !setup);
    signInputs.forEach((input, i) => {
      const s = p.signs[i];
      input.value = s ? SIGN[s] : "";
      input.className = NAMES[s] || "";
      input.readOnly = !setup;
      input.tabIndex = setup ? 0 : -1;
    });
    totalInputs.forEach((input, k) => {
      const t = p.totals[k];
      if (document.activeElement !== input) input.value = String(t).replace("-", "−");
      input.readOnly = !setup;
      input.tabIndex = setup ? 0 : -1;
      input.classList.toggle("is-error", bad.totals.has(k));
    });
    squares.forEach((el, i) => {
      const v = marks[i], notes = !v && !setup ? page.notes[i] : 0;
      if (notes) el.innerHTML = `<span class="notes">${[1, 2, 3, 4, 5, 6, 7, 8, 9].filter((d) => notes & (1 << d)).map((d) => `<i>${d}</i>`).join("")}</span>`;
      else el.textContent = v || "";
      el.disabled = setup;
      el.classList.toggle("is-selected", !setup && i === page.selected);
      el.classList.toggle("is-found", !!v && !!page.by[i]);
      el.classList.toggle("is-new", page.latest.has(i));
      el.classList.toggle("is-error", bad.squares.has(i));
      el.tabIndex = i === page.selected ? 0 : -1;
      el.setAttribute("aria-label", `Row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}: ${v ? `${v}${page.by[i] ? ", from the answer" : ""}` : notes ? "empty, with notes" : "empty"}`);
    });
    padEl.querySelectorAll(".ps-key").forEach((b) => b.classList.toggle("is-used", marks.includes(+b.dataset.n) && b.dataset.n !== "0"));
  }

  function put(page, i, v) {
    if (page.setup) return;
    if (page.noting && v) page.note(i, v);
    else page.mark([[i, v]]);
  }

  const page = Playset.puzzle({
    storageKey: "crisscross",
    most: 9,
    things: "numbers",
    none: "No numbers fit these signs and totals.",
    how: {
      play: "Tap a square, then a number. Each of 1 to 9 goes in once.",
      setup: "Type the signs (+ − × ÷) and totals from your puzzle.",
    },
    read(s) {
      if (!Array.isArray(s.signs) || s.signs.length !== 12 || !Array.isArray(s.totals) || s.totals.length !== 6) return null;
      return {
        size: 3,
        signs: s.signs.map((v) => (Object.hasOwn(SIGN, v) ? v : "")),
        totals: s.totals.map((t) => (t !== "" && t !== null && Number.isInteger(+t) && Math.abs(+t) <= MOST ? +t : "")),
      };
    },
    random(size, last) {
      const other = CrissCrossPuzzles.filter((p) => !last || [...p.ops].join() !== last.signs.join() || p.totals.join() !== last.totals.join());
      const p = Playset.random.pick(other);
      return { size: 3, signs: [...p.ops], totals: [...p.totals] };
    },
    clear: () => ({ size: 3, signs: new Array(12).fill(""), totals: new Array(6).fill("") }),
    blank: (p) => !p.signs.some(Boolean) && p.totals.every((t) => t === ""),
    resize: (p) => p,
    count: () => 9,
    solve: (p) => (full(p) ? S.solveAll(p.signs, p.totals, 2) : Object.assign([], { why: "Some signs or totals are missing. Fill them in with Set up." })),
    next(p, marks, answer) {
      const s = S.next(p.signs, p.totals, marks, answer);
      return s && { got: [[s.i, s.v]], words: `Row ${Math.floor(s.i / 3) + 1}, column ${(s.i % 3) + 1} is ${s.v}. ${s.why || "This one is harder to see."}` };
    },
    full: (p, marks) => marks.every(Boolean),
    finished: (p, marks) => full(p) && marks.every(Boolean) && new Set(marks).size === 9 && S.fitsAllClues(p.signs, p.totals, marks),
    pace: () => 900, // (there are only nine)
    name: (i, v) => `The ${v} at row ${Math.floor(i / 3) + 1}, column ${(i % 3) + 1}`,
    focus: (i) => { if (boardEl.contains(document.activeElement)) squares[i].focus(); },
    draw,
    key(e, page) {
      if (/^[1-9]$/.test(e.key)) put(page, page.selected, +e.key);
      else if (e.key === "Backspace" || e.key === "Delete" || e.key === "0") put(page, page.selected, 0);
    },
  });

  boardEl.addEventListener("click", (e) => {
    const i = squares.indexOf(e.target.closest(".blank"));
    if (i < 0 || page.setup) return;
    page.selected = i;
    draw(page);
  });

  // "input" covers typing on any keyboard, pasting and autofill alike.
  signInputs.forEach((input, i) => input.addEventListener("input", () => {
    const signs = page.puzzle.signs.slice();
    signs[i] = S.readSign(input.value);
    input.value = SIGN[signs[i]] || "";
    page.change({ ...page.puzzle, signs });
  }));
  totalInputs.forEach((input, k) => {
    input.addEventListener("input", () => {
      const minus = /^\s*[-−–]/.test(input.value), digits = input.value.replace(/\D/g, "");
      const n = Math.min(MOST, +digits) * (minus ? -1 : 1);
      input.value = digits ? String(n).replace("-", "−") : minus ? "−" : "";
      const totals = page.puzzle.totals.slice();
      totals[k] = digits ? n : "";
      page.change({ ...page.puzzle, totals });
    });
    input.addEventListener("blur", () => draw(page));
  });

  for (let n = 1; n <= 9; n++) padEl.insertAdjacentHTML("beforeend", `<button type="button" class="ps-key" data-n="${n}">${n}</button>`);
  padEl.insertAdjacentHTML("beforeend", '<button type="button" class="ps-key" data-n="0" aria-label="Erase"><svg viewBox="0 0 16 16" width="16" height="16" aria-hidden="true"><path d="M4 4l8 8M12 4l-8 8" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" /></svg></button>');
  padEl.addEventListener("click", (e) => {
    const k = e.target.closest(".ps-key");
    if (k) put(page, page.selected, +k.dataset.n);
  });

  // Names a screen reader can say: which problem each sign or total belongs to.
  signInputs.forEach((el, i) => {
    const line = S.LINES.find(({ signs }) => signs.includes(i));
    el.setAttribute("aria-label", `${line.name[0].toUpperCase()}${line.name.slice(1)}, ${line.signs[0] === i ? "first" : "second"} sign`);
  });
  totalInputs.forEach((el, k) => el.setAttribute("aria-label", `${S.LINES[k].name[0].toUpperCase()}${S.LINES[k].name.slice(1)} total`));
  page.update();
  window.CrissCrossApp = page;
})();
