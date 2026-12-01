import { SUDOKU_PUZZLE, SUDOKU_SOLUTION, NONOGRAM_PATTERN, moveBoard, getClues, isNonogramSolved, isSudokuSolved } from "./puzzles.js";

const $ = id => document.getElementById(id);
const SAVE_KEY = "office-brain-games-v1";
const todayKey = new Date().toISOString().slice(0, 10);
const freshStats = () => ({ best: 0, solved: 0, daily: "", played: 0 });
let stats;
try { stats = { ...freshStats(), ...JSON.parse(localStorage.getItem(SAVE_KEY) || "{}") }; } catch { stats = freshStats(); }
function saveStats() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(stats)); } catch {} }
function renderStats() {
  $("bestScore").textContent = stats.best.toLocaleString();
  $("solvedCount").innerHTML = `${stats.solved} <small>局</small>`;
  const done = stats.daily === todayKey;
  $("dailyStatus").textContent = done ? "已完成 ✓" : "等你来玩";
  $("dailyBadge").textContent = done ? "今日已点亮 ✦" : "今日待完成";
  $("dailyBadge").classList.toggle("done", done);
}
let currentGame = "";
let board2048 = [];
let score2048 = 0;
let bestAtStart = stats.best;
let selectedCell = 0;
let sudokuBoard = [];
let nonoBoard = [];
let touchStart = null;
let gameFinished = false;

function openGame(name) {
  currentGame = name;
  $("gameOverlay").hidden = false;
  document.body.style.overflow = "hidden";
  startGame();
}
function closeGame() {
  $("gameOverlay").hidden = true;
  document.body.style.overflow = "";
  currentGame = "";
}
function say(text) { $("gameMessage").textContent = text; }
function countSolved() {
  if (gameFinished) return;
  gameFinished = true;
  stats.solved += 1;
  stats.played += 1;
  if (currentGame === "nonogram") stats.daily = todayKey;
  saveStats(); renderStats();
  say(currentGame === "2048" ? "太棒啦！你合成了 2048！🎉" : "完成啦！你的观察力真棒！✦");
}
function startGame() {
  gameFinished = false;
  $("gameBoard").className = "game-board";
  $("gameControls").innerHTML = "";
  if (currentGame === "2048") start2048();
  if (currentGame === "sudoku") startSudoku();
  if (currentGame === "nonogram") startNonogram();
}
function start2048() {
  $("gameEyebrow").textContent = "NUMBER MERGE";
  $("gameTitle").textContent = "数字合合乐";
  $("gameInstructions").textContent = "使用方向键或滑动屏幕，让相同数字碰在一起。";
  board2048 = Array(16).fill(0); score2048 = 0; bestAtStart = stats.best;
  spawnTile(); spawnTile(); render2048();
  $("gameControls").innerHTML = '<button class="control-button" id="new2048">重新洗牌</button><span class="score-pill">合成相同数字，冲击 2048 ✦</span>';
  $("new2048").addEventListener("click", start2048);
  say("小提示：每次移动后会出现一个新数字。");
}
function spawnTile() {
  const empty = board2048.map((v, i) => v === 0 ? i : -1).filter(i => i >= 0);
  if (!empty.length) return false;
  const index = empty[Math.floor(Math.random() * empty.length)];
  board2048[index] = Math.random() < .9 ? 2 : 4;
  return true;
}
function render2048() {
  $("gameBoard").innerHTML = `<div class="score-line"><span class="score-pill">本局分数 <b>${score2048}</b></span><span class="score-pill">最佳纪录 <b>${Math.max(stats.best, score2048)}</b></span></div><div class="board-2048" id="board2048">${board2048.map(value => `<div class="cell-2048 ${value ? "v" + Math.min(value,2048) : ""}">${value || ""}</div>`).join("")}</div>`;
  $("board2048").addEventListener("touchstart", event => { const t = event.changedTouches[0]; touchStart = { x:t.clientX, y:t.clientY }; }, { passive:true });
  $("board2048").addEventListener("touchend", event => {
    if (!touchStart) return;
    const t = event.changedTouches[0], dx = t.clientX - touchStart.x, dy = t.clientY - touchStart.y; touchStart = null;
    if (Math.max(Math.abs(dx),Math.abs(dy)) < 22) return;
    move2048(Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? "right" : "left") : (dy > 0 ? "down" : "up"));
  }, { passive:true });
}
function move2048(direction) {
  if (currentGame !== "2048" || gameFinished) return;
  const result = moveBoard(board2048, direction);
  if (!result.changed) return;
  board2048 = result.board; score2048 += result.score; spawnTile();
  if (score2048 > stats.best) { stats.best = score2048; saveStats(); }
  render2048();
  if (board2048.includes(2048)) countSolved();
  else if (!board2048.includes(0) && !["left","right","up","down"].some(dir => moveBoard(board2048,dir).changed)) say("棋盘满啦！点击重新洗牌，再来一局吧。");
}
function startSudoku() {
  $("gameEyebrow").textContent = "MINI LOGIC";
  $("gameTitle").textContent = "迷你数独";
  $("gameInstructions").textContent = "选中空格，再选择 1–4。每行、每列和每个 2×2 宫格都不能重复。";
  sudokuBoard = [...SUDOKU_PUZZLE]; selectedCell = 1; renderSudoku();
  $("gameControls").innerHTML = '<div class="number-pad">' + [1,2,3,4].map(n => `<button data-number="${n}">${n}</button>`).join("") + '<button class="erase" data-number="0">⌫</button></div><button class="control-button" id="checkSudoku">检查答案</button><button class="control-button" id="hintSudoku">给我提示</button>';
  $("gameControls").querySelectorAll("[data-number]").forEach(button => button.addEventListener("click", () => enterSudoku(Number(button.dataset.number))));
  $("checkSudoku").addEventListener("click", checkSudoku);
  $("hintSudoku").addEventListener("click", hintSudoku);
  say("先从只有一个可能数字的格子开始吧。");
}
function renderSudoku() {
  $("gameBoard").innerHTML = '<div class="sudoku-grid">' + sudokuBoard.map((value,index) => {
    const fixed = SUDOKU_PUZZLE[index] !== 0;
    return `<button class="sudoku-cell ${fixed ? "fixed" : ""} ${selectedCell === index ? "selected" : ""}" data-cell="${index}" ${fixed ? "disabled" : ""}>${value || ""}</button>`;
  }).join("") + '</div>';
  $("gameBoard").querySelectorAll("[data-cell]").forEach(button => button.addEventListener("click", () => { selectedCell = Number(button.dataset.cell); renderSudoku(); }));
}
function enterSudoku(value) {
  if (SUDOKU_PUZZLE[selectedCell]) { say("这个数字是题目给出的，不能修改哦。"); return; }
  sudokuBoard[selectedCell] = value;
  renderSudoku();
  if (isSudokuSolved(sudokuBoard)) countSolved();
}
function checkSudoku() {
  const wrong = sudokuBoard.some((value,index) => value && value !== SUDOKU_SOLUTION[index]);
  if (isSudokuSolved(sudokuBoard)) countSolved();
  else say(wrong ? "有几个数字还不太对，再检查一下行列关系吧。" : "目前填入的数字都正确，继续完成剩下的空格！🙂");
}
function hintSudoku() {
  const index = sudokuBoard.findIndex((value,i) => !value && SUDOKU_PUZZLE[i] === 0);
  if (index < 0) { say("已经没有空格啦，检查一下答案吧。"); return; }
  sudokuBoard[index] = SUDOKU_SOLUTION[index]; selectedCell = index; renderSudoku(); say("送你一个小提示：第 " + (Math.floor(index / 4) + 1) + " 行第 " + (index % 4 + 1) + " 列。");
  if (isSudokuSolved(sudokuBoard)) countSolved();
}
function startNonogram() {
  $("gameEyebrow").textContent = "PIXEL PICTURE";
  $("gameTitle").textContent = "像素填填看";
  $("gameInstructions").textContent = "根据每行、每列的数字提示涂格子。数字表示连续涂色的格数，空格之间至少隔一格。";
  nonoBoard = Array(25).fill(0);
  const columns = Array.from({length:5},(_,col) => getClues(NONOGRAM_PATTERN.map(row => row[col])));
  const rows = NONOGRAM_PATTERN.map(getClues);
  $("gameBoard").innerHTML = '<div class="nonogram-wrap"><div></div><div class="col-clues">' + columns.map(clue => `<span>${clue.join(" ")}</span>`).join("") + '</div><div class="row-clues">' + rows.map(clue => `<span>${clue.join(" ")}</span>`).join("") + '</div><div class="nonogram-grid">' + nonoBoard.map((_,index) => `<button class="nono-cell" data-nono="${index}" aria-label="第${Math.floor(index/5)+1}行第${index%5+1}列"></button>`).join("") + '</div></div>';
  $("gameBoard").querySelectorAll("[data-nono]").forEach(button => button.addEventListener("click", () => toggleNono(Number(button.dataset.nono))));
  $("gameControls").innerHTML = '<button class="control-button" id="checkNono">检查图案</button><button class="control-button" id="clearNono">清空重来</button><span class="score-pill">点按涂色 · 再点标记 ×</span>';
  $("checkNono").addEventListener("click", checkNono);
  $("clearNono").addEventListener("click", startNonogram);
  say("试着先找数字线索最多的那一行吧！");
}
function toggleNono(index) {
  if (gameFinished) return;
  nonoBoard[index] = (nonoBoard[index] + 1) % 3;
  const cell = $("gameBoard").querySelector(`[data-nono="${index}"]`);
  cell.classList.toggle("filled", nonoBoard[index] === 1);
  cell.classList.toggle("marked", nonoBoard[index] === 2);
  cell.textContent = nonoBoard[index] === 2 ? "×" : "";
}
function checkNono() {
  const filled = nonoBoard.map(value => value === 1 ? 1 : 0);
  if (isNonogramSolved(filled)) countSolved();
  else say("还差一点点！检查一下每行和每列的连续格子数量。");
}

document.querySelectorAll("[data-game]").forEach(button => button.addEventListener("click", () => openGame(button.dataset.game)));
$("backBtn").addEventListener("click", closeGame);
$("restartBtn").addEventListener("click", startGame);
$("dailyBtn").addEventListener("click", () => openGame("nonogram"));
document.addEventListener("keydown", event => {
  if (currentGame !== "2048") { if (event.key === "Escape" && currentGame) closeGame(); return; }
  const keys = { ArrowLeft:"left", ArrowRight:"right", ArrowUp:"up", ArrowDown:"down" };
  if (keys[event.key]) { event.preventDefault(); move2048(keys[event.key]); }
  if (event.key === "Escape") closeGame();
});
$("gameOverlay").addEventListener("click", event => { if (event.target === $("gameOverlay")) closeGame(); });
$("version").textContent = "v2.0.0";
renderStats();
