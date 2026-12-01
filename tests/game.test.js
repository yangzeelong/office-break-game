import test from "node:test";
import assert from "node:assert/strict";
import { createInitialState, levelThreshold, normalizeState, performAction, buyDecoration, toggleDecoration, DECORATIONS, MAX_ENERGY } from "../src/game.js";

test("new game starts with inventory support", () => {
  assert.deepEqual(createInitialState(), { level:1, energy:30, coins:0, prosperity:0, xp:0, paused:false, ownedDecor:[], placedDecor:[] });
});
test("plant spends energy and increases prosperity and experience", () => {
  const result = performAction(createInitialState(),"plant");
  assert.equal(result.state.energy,25); assert.equal(result.state.prosperity,8); assert.equal(result.state.xp,12);
});
test("rest restores energy but never exceeds cap", () => {
  assert.equal(performAction({...createInitialState(),energy:25},"rest").state.energy,MAX_ENERGY);
});
test("insufficient energy does not mutate resources", () => {
  const result = performAction({...createInitialState(),energy:2},"plant");
  assert.equal(result.state.energy,2); assert.equal(result.state.prosperity,0);
});
test("level up consumes threshold and grants energy", () => {
  const result = performAction({...createInitialState(),xp:levelThreshold(1)-12},"plant");
  assert.equal(result.state.level,2); assert.equal(result.state.energy,30);
});
test("buying decor deducts shells and adds it to inventory", () => {
  const result = buyDecoration({...createInitialState(),coins:20},"flower-bed");
  assert.equal(result.state.coins,8); assert.deepEqual(result.state.ownedDecor,["flower-bed"]);
});
test("locked or unaffordable decor cannot be bought", () => {
  const locked = buyDecoration({...createInitialState(),coins:999},"bench");
  assert.equal(locked.state.coins,999); assert.equal(locked.state.ownedDecor.length,0);
  const poor = buyDecoration(createInitialState(),"flower-bed");
  assert.equal(poor.state.coins,0); assert.equal(poor.state.ownedDecor.length,0);
});
test("owned decoration can be placed and collected again", () => {
  const owned = {...createInitialState(),ownedDecor:["mushroom"]};
  const placed = toggleDecoration(owned,"mushroom");
  assert.deepEqual(placed.state.placedDecor,["mushroom"]);
  const stored = toggleDecoration(placed.state,"mushroom");
  assert.deepEqual(stored.state.placedDecor,[]);
});
test("placement is limited to six decorations", () => {
  const ids = DECORATIONS.slice(0,7).map(x=>x.id);
  const state = {...createInitialState(),ownedDecor:ids,placedDecor:ids.slice(0,6)};
  assert.equal(toggleDecoration(state,ids[6]).state.placedDecor.length,6);
});
test("legacy saves migrate and invalid decoration ids are discarded", () => {
  const state = normalizeState({level:2,energy:999,coins:4,prosperity:2.9,xp:-1,paused:true,ownedDecor:["flower-bed","bad"],placedDecor:["flower-bed","bad"]});
  assert.equal(state.level,2); assert.equal(state.energy,30); assert.equal(state.prosperity,2);
  assert.deepEqual(state.ownedDecor,["flower-bed"]); assert.deepEqual(state.placedDecor,["flower-bed"]); assert.equal(state.paused,false);
});
