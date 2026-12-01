import { createInitialState, levelThreshold, normalizeState, performAction, buyDecoration, toggleDecoration, DECORATIONS, MILESTONES, SAVE_KEY } from "./game.js";
const $ = id => document.getElementById(id);
const readSave = () => { try { return normalizeState(JSON.parse(localStorage.getItem(SAVE_KEY))); } catch { return createInitialState(); } };
let state = readSave();
function save() {
  try { localStorage.setItem(SAVE_KEY,JSON.stringify({ ...state, paused:false })); $("saveState").textContent = "● 已自动保存"; }
  catch { $("saveState").textContent = "● 保存失败"; }
}
function message(text) { $("message").textContent = text; }
function update(next) { state = next; save(); render(); }
function act(action) {
  if (state.paused) return;
  const result = performAction(state,action); state = result.state; message(result.message); save(); render();
}
function renderDecor() {
  $("decorLayer").innerHTML = state.placedDecor.map((id,i) => {
    const item = DECORATIONS.find(x => x.id === id);
    return item ? `<span class="placed-decor decor-${i}" title="${item.name}">${item.icon}</span>` : "";
  }).join("");
}
function renderShop() {
  $("shopCoins").textContent = state.coins;
  $("shopGrid").innerHTML = DECORATIONS.map(item => {
    const owned = state.ownedDecor.includes(item.id);
    const locked = state.level < item.level;
    const disabled = owned || locked || state.coins < item.cost;
    return `<article class="shop-item ${locked ? "locked" : ""}"><span class="shop-icon">${item.icon}</span><div class="shop-copy"><b>${item.name}</b><small>${locked ? `等级 ${item.level} 解锁` : item.description}</small></div><button data-buy="${item.id}" ${disabled ? "disabled" : ""}>${owned ? "已拥有" : locked ? "未解锁" : `🐚 ${item.cost}`}</button></article>`;
  }).join("");
  $("shopGrid").querySelectorAll("[data-buy]").forEach(button => button.addEventListener("click",() => {
    const result = buyDecoration(state,button.dataset.buy); update(result.state); message(result.message);
  }));
}
function renderInventory() {
  $("decorCount").textContent = `${state.ownedDecor.length}/${DECORATIONS.length}`;
  $("inventory").innerHTML = state.ownedDecor.length ? state.ownedDecor.map(id => {
    const item = DECORATIONS.find(x => x.id === id), placed = state.placedDecor.includes(id);
    return `<button class="inventory-item ${placed ? "is-placed" : ""}" data-place="${id}" aria-pressed="${placed}"><span>${item.icon}</span><b>${item.name}</b><small>${placed ? "岛上展示中 · 点击收起" : "点击摆放到岛上"}</small></button>`;
  }).join("") : '<div class="empty-inventory"><span>🧺</span><b>收藏盒还是空的</b><small>去小商店挑一件喜欢的装饰吧。</small></div>';
  $("inventory").querySelectorAll("[data-place]").forEach(button => button.addEventListener("click",() => {
    const result = toggleDecoration(state,button.dataset.place); update(result.state); message(result.message);
  }));
}
function renderMilestones() {
  $("milestones").innerHTML = MILESTONES.map(item => `<div class="milestone ${state.level >= item.level ? "done" : ""}"><span>${state.level >= item.level ? "✓" : item.level}</span><div><b>${item.name}</b><small>${item.note}</small></div></div>`).join("");
}
function render() {
  const threshold = levelThreshold(state.level);
  $("level").textContent = state.level; $("energy").textContent = `${state.energy}/30`;
  $("coins").textContent = state.coins; $("prosperity").textContent = state.prosperity;
  $("stageName").textContent = MILESTONES.filter(x => x.level <= state.level).at(-1)?.name || "初生小岛";
  $("islandName").textContent = state.level >= 5 ? "彩虹岛" : state.level >= 3 ? "海边度假地" : state.level >= 2 ? "海风花园" : "初生小岛";
  $("levelPill").textContent = `LV. ${state.level}`;
  $("islandMood").textContent = state.prosperity >= 60 ? "花草茂盛，小动物也来做客啦。" : "海风轻轻吹，今天也很适合慢下来。";
  $("stageHint").textContent = state.level >= 5 ? "你已经把小岛变成了温柔的彩虹乐园。" : `再成长一点，就能解锁：${MILESTONES.find(x => x.level > state.level)?.name || "更多惊喜"}。`;
  $("xpText").textContent = `${state.xp} / ${threshold}`;
  $("xpBar").style.width = `${Math.min(100,state.xp/threshold*100)}%`;
  $("pauseBtn").textContent = state.paused ? "▶ 继续" : "Ⅱ 暂停";
  $("pauseBtn").setAttribute("aria-pressed",String(state.paused));
  document.body.classList.toggle("paused",state.paused);
  renderDecor(); renderShop(); renderInventory(); renderMilestones();
}
document.querySelectorAll("[data-action]").forEach(button => button.addEventListener("click",() => act(button.dataset.action)));
$("pauseBtn").addEventListener("click",() => { state.paused = !state.paused; message(state.paused ? "已经暂停，安心去忙吧。小岛会在这里等你。" : "欢迎回来，继续享受这段小小的岛屿时光。"); render(); });
$("resetBtn").addEventListener("click",() => {
  if (!window.confirm("确定重新开始吗？当前小岛进度和装饰收藏都会清空。")) return;
  state = createInitialState(); save(); message("一座崭新的小岛正在等你！"); render();
});
$("version").textContent = `v${document.documentElement.dataset.version || "1.1.0"}`;
render(); message("欢迎回来！今天也给自己一点轻松的时间吧。");
