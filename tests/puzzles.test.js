import test from "node:test";
import assert from "node:assert/strict";
import { mergeLine, moveBoard, getClues, isNonogramSolved, isSudokuSolved, SUDOKU_SOLUTION, NONOGRAM_PATTERN } from "../src/puzzles.js";

test("2048 merges each pair only once", () => {
  assert.deepEqual(mergeLine([2,2,2,2]), { line:[4,4,0,0], gained:8 });
  assert.deepEqual(mergeLine([2,2,4,0]), { line:[4,4,0,0], gained:4 });
});
test("2048 movement handles all directions", () => {
  const board = [2,2,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0];
  assert.deepEqual(moveBoard(board,"left").board.slice(0,4),[4,0,0,0]);
  assert.deepEqual(moveBoard(board,"right").board.slice(0,4),[0,0,0,4]);
  assert.equal(moveBoard(board,"left").score,4);
});
test("2048 reports unchanged moves", () => {
  const board = [2,0,0,0, 0,0,0,0, 0,0,0,0, 0,0,0,0];
  assert.equal(moveBoard(board,"left").changed,false);
});
test("nonogram clue runs are calculated", () => {
  assert.deepEqual(getClues([0,1,1,0,1]),[2,1]);
  assert.deepEqual(getClues([0,0,0,0,0]),[0]);
});
test("nonogram accepts the complete pattern", () => {
  assert.equal(isNonogramSolved(NONOGRAM_PATTERN.flat()),true);
  assert.equal(isNonogramSolved(Array(25).fill(0)),false);
});
test("4x4 sudoku solution satisfies rows, columns and boxes", () => {
  assert.equal(isSudokuSolved(SUDOKU_SOLUTION),true);
  const wrong = [...SUDOKU_SOLUTION]; wrong[0] = 2;
  assert.equal(isSudokuSolved(wrong),false);
});
