import test from "node:test";
import assert from "node:assert/strict";
import vm from "node:vm";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";

const source = await readFile(resolve("src/minesweeper-core.js"), "utf8");
const context = vm.createContext({});
vm.runInContext(source, context);
const Core = context.MinesweeperCore;

test("first click and its surrounding cells are always safe", () => {
  const board = Core.createMinefield(9, 9, 10, 40, () => 0.42);
  for (const index of [40, ...Core.neighbors(40, 9, 9)]) assert.equal(board[index].mine, false);
  assert.equal(board.filter(cell => cell.mine).length, 10);
});
test("neighbor counts match actual adjacent mines", () => {
  const rows = 9, cols = 9, board = Core.createMinefield(rows, cols, 10, 40);
  board.forEach((cell, index) => {
    const expected = Core.neighbors(index, rows, cols).filter(i => board[i].mine).length;
    assert.equal(cell.count, expected);
  });
});
test("revealing a zero cell expands through connected empty cells", () => {
  const board = Array.from({ length: 9 }, () => ({ mine: false, count: 0, revealed: false, flagged: false }));
  board[8].mine = true; board[7].count = 1;
  const result = Core.revealCell(board, 0, 3, 3);
  assert.equal(result.exploded, false);
  assert.equal(result.board[0].revealed, true);
  assert.equal(result.board[7].revealed, true);
  assert.equal(result.board[8].revealed, false);
});
test("flags toggle without revealing cells", () => {
  const board = Array.from({ length: 4 }, () => ({ mine: false, count: 0, revealed: false, flagged: false }));
  const flagged = Core.toggleFlag(board, 2);
  assert.equal(flagged[2].flagged, true);
  assert.equal(flagged[2].revealed, false);
  assert.equal(Core.toggleFlag(flagged, 2)[2].flagged, false);
});
test("win condition requires every safe cell to be revealed", () => {
  const board = [{ mine: true, revealed: false }, { mine: false, revealed: true }];
  assert.equal(Core.isWon(board), true);
  board[1].revealed = false;
  assert.equal(Core.isWon(board), false);
});
