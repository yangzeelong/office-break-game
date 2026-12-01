export const SAVE_KEY = "office-break-game-save-v1";
export const MAX_ENERGY = 30;
export const DECORATIONS = [
  { id:"flower-bed", name:"彩色花圃", icon:"🌷", cost:12, level:1, description:"给草地添一点颜色" },
  { id:"mushroom", name:"蘑菇小屋", icon:"🍄", cost:18, level:1, description:"森林里的小惊喜" },
  { id:"bench", name:"海边长椅", icon:"🪑", cost:24, level:2, description:"坐下来听听海浪" },
  { id:"lamp", name:"星星路灯", icon:"🏮", cost:30, level:2, description:"夜晚也有温柔灯光" },
  { id:"fountain", name:"圆形喷泉", icon:"⛲", cost:48, level:3, description:"叮咚作响的小水景" },
  { id:"sailboat", name:"迷你帆船", icon:"⛵", cost:60, level:3, description:"驶向远方的小小梦想" },
  { id:"pavilion", name:"林间凉亭", icon:"🏯", cost:85, level:4, description:"树荫下的安静角落" },
  { id:"rainbow", name:"彩虹风车", icon:"🌈", cost:110, level:5, description:"把好心情留在岛上" }
];
export const MILESTONES = [
  { level:1, name:"发现一座小岛", note:"你的故事从这里开始" },
  { level:2, name:"海风花园", note:"解锁更多装饰" },
  { level:3, name:"海边度假地", note:"喷泉和帆船已开放" },
  { level:4, name:"森林小天地", note:"凉亭等待你的到来" },
  { level:5, name:"彩虹岛", note:"解锁全部装饰" }
];
export function createInitialState() {
  return { level:1, energy:MAX_ENERGY, coins:0, prosperity:0, xp:0, paused:false, ownedDecor:[], placedDecor:[] };
}
export function levelThreshold(level) { return 50 + Math.max(0, level - 1) * 25; }
function levelUp(state, message) {
  while (state.xp >= levelThreshold(state.level)) {
    state.xp -= levelThreshold(state.level);
    state.level += 1;
    state.energy = Math.min(MAX_ENERGY, state.energy + 5);
    message += ` 小岛升到了 ${state.level} 级！`;
  }
  return { state, message };
}
export function performAction(state, action) {
  const next = { ...state, ownedDecor:[...state.ownedDecor], placedDecor:[...state.placedDecor] };
  const costs = { plant:5, fish:4, clean:3 };
  if (action === "rest") {
    if (next.energy === MAX_ENERGY) return { state:next, message:"活力已经满啦，去岛上逛逛吧。" };
    next.energy = Math.min(MAX_ENERGY, next.energy + 12);
    return { state:next, message:"茶香暖暖的，恢复了 12 点活力。" };
  }
  if (!Object.hasOwn(costs, action)) return { state:next, message:"这个行动暂时不可用。" };
  if (next.energy < costs[action]) return { state:next, message:"活力不够啦，先泡杯茶休息一下。" };
  next.energy -= costs[action];
  if (action === "plant") { next.prosperity += 8; next.xp += 12; return levelUp(next,"种下了一棵树苗，岛上又多了一抹绿色！"); }
  if (action === "fish") { const reward = 4 + Math.floor(next.level / 2); next.coins += reward; next.xp += 8; return levelUp(next,`钓到一条闪闪发光的小鱼，获得 ${reward} 枚贝壳！`); }
  next.prosperity += 5; next.coins += 2; next.xp += 7;
  return levelUp(next,"海滩干净了许多，还捡到了 2 枚贝壳。");
}
export function buyDecoration(state, decorId) {
  const item = DECORATIONS.find(x => x.id === decorId);
  const next = { ...state, ownedDecor:[...state.ownedDecor], placedDecor:[...state.placedDecor] };
  if (!item) return { state:next, message:"没有找到这件装饰。" };
  if (next.ownedDecor.includes(decorId)) return { state:next, message:"这件装饰已经在你的收藏里啦。" };
  if (next.level < item.level) return { state:next, message:`小岛达到 ${item.level} 级后就能购买啦。` };
  if (next.coins < item.cost) return { state:next, message:"贝壳还不够，多去海边走走吧。" };
  next.coins -= item.cost;
  next.ownedDecor.push(decorId);
  return { state:next, message:`带回了${item.name}！去“我的装饰”把它摆出来吧。` };
}
export function toggleDecoration(state, decorId) {
  const next = { ...state, ownedDecor:[...state.ownedDecor], placedDecor:[...state.placedDecor] };
  if (!next.ownedDecor.includes(decorId)) return { state:next, message:"先去商店把它带回家吧。" };
  if (next.placedDecor.includes(decorId)) {
    next.placedDecor = next.placedDecor.filter(id => id !== decorId);
    return { state:next, message:"装饰已经收进收藏盒啦。" };
  }
  if (next.placedDecor.length >= 6) return { state:next, message:"小岛已经摆得很漂亮啦，先收起一件再摆新的吧。" };
  next.placedDecor.push(decorId);
  return { state:next, message:"布置完成！小岛又多了一处可爱的风景。" };
}
export function normalizeState(raw) {
  const initial = createInitialState();
  if (!raw || typeof raw !== "object") return initial;
  for (const key of ["level","energy","coins","prosperity","xp"]) {
    if (Number.isFinite(raw[key])) initial[key] = Math.max(0,Math.floor(raw[key]));
  }
  initial.level = Math.max(1,initial.level);
  initial.energy = Math.min(MAX_ENERGY,initial.energy);
  const valid = new Set(DECORATIONS.map(x => x.id));
  initial.ownedDecor = Array.isArray(raw.ownedDecor) ? [...new Set(raw.ownedDecor.filter(id => valid.has(id)))] : [];
  initial.placedDecor = Array.isArray(raw.placedDecor) ? [...new Set(raw.placedDecor.filter(id => valid.has(id) && initial.ownedDecor.includes(id)))].slice(0,6) : [];
  initial.paused = false;
  return initial;
}
