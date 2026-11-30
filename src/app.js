import { createInitialState, levelThreshold, normalizeState, performAction, SAVE_KEY } from "./game.js";
const $ = (id) => document.getElementById(id);
const readSave = () => {
  try { return normalizeState(JSON.parse(localStorage.getItem(SAVE_KEY))); }
  catch { return createInitialState(); }
};
let state = readSave();
function save() {
  try {
    const snapshot = { ...state, paused: false };
    localStorage.setItem(SAVE_KEY, JSON.stringify(snapshot));
  } catch { setMessage("浏览器暂时无法保存，请检查本地存储设置。"); }
}
function setMessage(message) { $("message").textContent = message; }
function render() {
  $("level").textContent = state.level;
  $("energy").textContent = `${state.energy} / 30`;
  $("coins").textContent = state.coins;
  $("prosperity").textContent = state.prosperity;
  $("islandName").textContent = state.level === 1 ? "一号小岛" : `繁荣小岛 · ${state.level} 级`;
  $("statusText").textContent = state.prosperity >= 40 ? "花草茂盛，海鸟也来做客了。" : "海风刚刚好，来种点东西吧。";
  const threshold = levelThreshold(state.level);
  $("xpText").textContent = `${state.xp} / ${threshold}`;
  $("xpBar").style.width = `${Math.min(100, state.xp / threshold * 100)}%`;
  $("pauseBtn").textContent = state.paused ? "继续" : "暂停";
  $("pauseBtn").setAttribute("aria-pressed", String(state.paused));
  document.body.classList.toggle("paused", state.paused);
}
function act(action) {
  if (state.paused) return;
  const result = performAction(state, action);
  state = result.state;
  setMessage(result.message);
  save(); render();
}
document.querySelectorAll("[data-action]").forEach((button) => {
  button.addEventListener("click", () => act(button.dataset.action));
});
$("pauseBtn").addEventListener("click", () => {
  state.paused = !state.paused;
  setMessage(state.paused ? "已暂停，放心去忙。回来点“继续”即可。" : "欢迎回来，小岛一直在这里。");
  render();
});
$("resetBtn").addEventListener("click", () => {
  if (!window.confirm("确定清空小岛进度吗？这个操作无法撤销。")) return;
  state = createInitialState();
  save(); setMessage("新岛屿已经准备好，重新开始吧！"); render();
});
$("version").textContent = `v${document.documentElement.dataset.version || "1.0.0"}`;
render();
setMessage("欢迎回来！做一个小行动，让小岛慢慢长大。");
