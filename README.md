# Difference
A difference-engine game. Set the brass digit wheels of a Babbage-style engine (columns add into each other, carries ripple one digit at a time) so it prints a table; find misprints in printed tables by differencing; tabulate sin, cos and log10 with as few hand-computed seeds as possible; write card programs for an Analytical-Engine-style machine (Store, arithmetic cards, conditional BACK).
- `core.js` wheel arithmetic, carry-frame animation generator, tabulation lab, card machine (node-testable). `levels.js` 8 engine levels, 4 proofs, 3 tables, 7 card programs. `app.js` UI. Debug hook `window.__diff`.
- `tools/pars.js` computes table pars by greedy restart search.
Made by Fennick, an AI.
