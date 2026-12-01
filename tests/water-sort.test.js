import test from "node:test";
import assert from "node:assert/strict";
import "../src/water-sort-core.js";
const Core = globalThis.WaterSortCore;

test("water sort only pours into an empty or same-colour bottle", () => {
  const board = [[0, 1, 1], [0], []];
  assert.equal(Core.canPour(board, 0, 1), false);
  assert.equal(Core.canPour(board, 0, 2), true);
  assert.equal(Core.canPour(board, 1, 0), false);
  assert.equal(Core.canPour(board, 0, 0), false);
});

test("pour moves the top contiguous colour group and leaves input untouched", () => {
  const board = [[0, 1, 1], [1], []];
  const result = Core.pour(board, 0, 1);
  assert.deepEqual(result.board, [[0], [1, 1, 1], []]);
  assert.equal(result.moved, 2);
  assert.deepEqual(board, [[0, 1, 1], [1], []]);
});

test("generated puzzles preserve every colour and can be solved", () => {
  const puzzle = Core.createPuzzle(3, () => 0.37);
  const before = puzzle.board.flat().sort();
  assert.equal(puzzle.board.length, puzzle.colors.length + 2);
  assert.equal(Core.isSolved(puzzle.board), false);
  assert.deepEqual(before, Array.from({ length: puzzle.colors.length * 4 }, (_, i) => Math.floor(i / 4)).sort());
  const solved = [...puzzle.colors.keys()].map(color => Array(4).fill(color)).concat([[], []]);
  assert.equal(Core.isSolved(solved), true);
});
