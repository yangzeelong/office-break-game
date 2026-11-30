export const SAVE_KEY = "office-break-game-save-v1";
export const MAX_ENERGY = 30;
export function createInitialState() {
  return { level: 1, energy: MAX_ENERGY, coins: 0, prosperity: 0, xp: 0, paused: false };
}
export function levelThreshold(level) {
  return 50 + Math.max(0, level - 1) * 25;
}
export function performAction(state, action) {
  const next = { ...state };
  const costs = { plant: 5, fish: 4, clean: 3 };
  if (action === "rest") {
    if (next.energy === MAX_ENERGY) return { state: next, message: "活力已经满啦，去岛上逛逛吧。" };
    next.energy = Math.min(MAX_ENERGY, next.energy + 12);
    return { state: next, message: "喝完茶舒服多了，恢复了 12 点活力。" };
  }
  if (!Object.hasOwn(costs, action)) return { state: next, message: "这个行动暂时不可用。" };
  if (next.energy < costs[action]) return { state: next, message: "活力不够啦，先喝杯茶休息一下。" };
  next.energy -= costs[action];
  if (action === "plant") {
    next.prosperity += 8; next.xp += 10;
    return levelUp(next, "种下了一棵小树，岛上更有生气了！");
  }
  if (action === "fish") {
    const reward = 4 + (next.level % 3);
    next.coins += reward; next.xp += 7;
    return levelUp(next, `钓到一条鱼，换来了 ${reward} 枚贝壳！`);
  }
  next.prosperity += 5; next.coins += 1; next.xp += 6;
  return levelUp(next, "海滩干净了许多，还捡到 1 枚贝壳。");
}
function levelUp(state, message) {
  let result = message;
  while (state.xp >= levelThreshold(state.level)) {
    state.xp -= levelThreshold(state.level);
    state.level += 1;
    state.energy = Math.min(MAX_ENERGY, state.energy + 5);
    result += ` 小岛升到了 ${state.level} 级！`;
  }
  return { state, message: result };
}
export function normalizeState(raw) {
  const initial = createInitialState();
  if (!raw || typeof raw !== "object") return initial;
  for (const key of ["level", "energy", "coins", "prosperity", "xp"]) {
    if (Number.isFinite(raw[key])) initial[key] = Math.max(0, Math.floor(raw[key]));
  }
  initial.level = Math.max(1, initial.level);
  initial.energy = Math.min(MAX_ENERGY, initial.energy);
  initial.paused = false;
  return initial;
}
