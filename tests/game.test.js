import test from "node:test";
import assert from "node:assert/strict";
import { createInitialState, levelThreshold, normalizeState, performAction, MAX_ENERGY } from "../src/game.js";
test("new game starts with expected resources", () => {
  assert.deepEqual(createInitialState(), { level: 1, energy: 30, coins: 0, prosperity: 0, xp: 0, paused: false });
});
test("plant spends energy and increases prosperity", () => {
  const result = performAction(createInitialState(), "plant");
  assert.equal(result.state.energy, 25);
  assert.equal(result.state.prosperity, 8);
  assert.equal(result.state.xp, 10);
});
test("rest restores energy but never exceeds cap", () => {
  const state = { ...createInitialState(), energy: 25 };
  assert.equal(performAction(state, "rest").state.energy, MAX_ENERGY);
});
test("not enough energy does not mutate resources", () => {
  const state = { ...createInitialState(), energy: 2 };
  const result = performAction(state, "plant");
  assert.equal(result.state.energy, 2);
  assert.equal(result.state.prosperity, 0);
});
test("level up consumes threshold and grants energy", () => {
  const state = { ...createInitialState(), xp: levelThreshold(1) - 10 };
  const result = performAction(state, "plant");
  assert.equal(result.state.level, 2);
  assert.equal(result.state.energy, 30);
});
test("save normalization rejects invalid values and caps energy", () => {
  const state = normalizeState({ level: -5, energy: 999, coins: "many", prosperity: 2.9, xp: -1, paused: true });
  assert.equal(state.level, 1);
  assert.equal(state.energy, 30);
  assert.equal(state.coins, 0);
  assert.equal(state.prosperity, 2);
  assert.equal(state.paused, false);
});
