// Classic deferred script: avoids module-loading edge cases on static hosting.
const SUDOKU_PUZZLE = [1,0,0,4,0,4,1,0,2,0,4,0,0,3,0,1];
const SUDOKU_SOLUTION = [1,2,3,4,3,4,1,2,2,1,4,3,4,3,2,1];
const NONOGRAM_PATTERN = [[0,1,1,1,0],[1,1,1,1,1],[1,1,1,1,1],[0,1,1,1,0],[0,0,1,0,0]];
function mergeLine(line) {
  const values=line.filter(Boolean), merged=[]; let gained=0;
  for(let i=0;i<values.length;i++){if(values[i]===values[i+1]){const v=values[i]*2;merged.push(v);gained+=v;i++;}else merged.push(values[i]);}
  while(merged.length<4)merged.push(0);
  return {line:merged,gained};
}
function moveBoard(board,direction){
  const next=Array(16).fill(0);let score=0;
  for(let index=0;index<4;index++){
    let line=[];
    for(let offset=0;offset<4;offset++){const row=direction==="left"||direction==="right"?index:offset;const col=direction==="left"||direction==="right"?offset:index;line.push(board[row*4+col]);}
    if(direction==="right"||direction==="down")line.reverse();
    const result=mergeLine(line);line=result.line;score+=result.gained;
    if(direction==="right"||direction==="down")line.reverse();
    for(let offset=0;offset<4;offset++){const row=direction==="left"||direction==="right"?index:offset;const col=direction==="left"||direction==="right"?offset:index;next[row*4+col]=line[offset];}
  }
  return {board:next,score,changed:next.some((v,i)=>v!==board[i])};
}
function getClues(line){const groups=[];let count=0;for(const cell of line){if(cell)count++;else if(count){groups.push(count);count=0;}}if(count)groups.push(count);return groups.length?groups:[0];}
function isNonogramSolved(board){return board.length===25&&board.every((v,i)=>(v===1)===Boolean(NONOGRAM_PATTERN[Math.floor(i/5)][i%5]));}
function isSudokuSolved(board){
  if(board.length!==16||board.some(v=>!Number.isInteger(v)||v<1||v>4))return false;
  for(let row=0;row<4;row++)if(new Set(board.slice(row*4,row*4+4)).size!==4)return false;
  for(let col=0;col<4;col++)if(new Set([board[col],board[col+4],board[col+8],board[col+12]]).size!==4)return false;
  for(let row=0;row<4;row+=2)for(let col=0;col<4;col+=2)if(new Set([board[row*4+col],board[row*4+col+1],board[(row+1)*4+col],board[(row+1)*4+col+1]]).size!==4)return false;
  return true;
}
const $=id=>document.getElementById(id);
const SAVE_KEY="office-brain-games-v1";
const todayKey=new Date().toLocaleDateString("en-CA");
const freshStats=()=>({best:0,solved:0,daily:"",played:0});
let stats;
try{stats={...freshStats(),...JSON.parse(localStorage.getItem(SAVE_KEY)||"{}")};}catch{stats=freshStats();}
function saveStats(){try{localStorage.setItem(SAVE_KEY,JSON.stringify(stats));}catch{}}
function renderStats(){
  $("bestScore").textContent=stats.best.toLocaleString();
  $("solvedCount").innerHTML=`${stats.solved} <small>局</small>`;
  const done=stats.daily===todayKey;
  $("dailyStatus").textContent=done?"已完成 ✓":"等你来玩";
  $("dailyBadge").textContent=done?"今日已点亮 ✦":"今日待完成";
  $("dailyBadge").classList.toggle("done",done);
}
let currentGame="",board2048=[],score2048=0,selectedCell=0,sudokuBoard=[],nonoBoard=[],touchStart=null,gameFinished=false;
function say(message){$("gameMessage").textContent=message;}
function openGame(name){
  if(!["2048","sudoku","nonogram","minesweeper","water-sort"].includes(name))return;
  currentGame=name;
  $("gameOverlay").hidden=false;
  $("gameOverlay").setAttribute("aria-hidden","false");
  document.body.style.overflow="hidden";
  startGame();
}
function closeGame(){
  $("gameOverlay").hidden=true;
  $("gameOverlay").setAttribute("aria-hidden","true");
  document.body.style.overflow="";
  currentGame="";
}
function countSolved(){
  if(gameFinished)return;
  gameFinished=true;stats.solved++;stats.played++;
  if(currentGame==="nonogram")stats.daily=todayKey;
  saveStats();renderStats();
  say(currentGame==="2048"?"太棒啦！你合成了 2048！🎉":"完成啦！你的观察力真棒！✦");
}
function startGame(){
  gameFinished=false;
  $("gameBoard").className="game-board";
  $("gameControls").innerHTML="";
  if(currentGame==="2048")start2048();
  if(currentGame==="sudoku")startSudoku();
  if(currentGame==="nonogram")startNonogram();
  if(currentGame==="minesweeper")startMinesweeper();
  if(currentGame==="water-sort")startWaterSort();
}
function start2048(){
  $("gameEyebrow").textContent="NUMBER MERGE";$("gameTitle").textContent="数字合合乐";
  $("gameInstructions").textContent="使用键盘方向键，或在棋盘上滑动，让相同数字合在一起。";
  board2048=Array(16).fill(0);score2048=0;spawnTile();spawnTile();render2048();
  $("gameControls").innerHTML='<button class="control-button" id="new2048">重新洗牌</button><span class="score-pill">合成相同数字，冲击 2048 ✦</span>';
  $("new2048").addEventListener("click",start2048);
  say("小提示：每次有效移动后，棋盘会出现一个新数字。");
}
function spawnTile(){
  const empty=board2048.map((v,i)=>v===0?i:-1).filter(i=>i>=0);
  if(!empty.length)return false;
  const index=empty[Math.floor(Math.random()*empty.length)];
  board2048[index]=Math.random()<.9?2:4;return true;
}
function render2048(){
  $("gameBoard").innerHTML=`<div class="score-line"><span class="score-pill">本局分数 <b>${score2048}</b></span><span class="score-pill">最佳纪录 <b>${Math.max(stats.best,score2048)}</b></span></div><div class="board-2048" id="board2048">${board2048.map(v=>`<div class="cell-2048 ${v?"v"+Math.min(v,2048):""}">${v||""}</div>`).join("")}</div>`;
  const board=$("board2048");
  board.addEventListener("touchstart",event=>{const t=event.changedTouches[0];touchStart={x:t.clientX,y:t.clientY};},{passive:true});
  board.addEventListener("touchend",event=>{
    if(!touchStart)return;
    const t=event.changedTouches[0],dx=t.clientX-touchStart.x,dy=t.clientY-touchStart.y;touchStart=null;
    if(Math.max(Math.abs(dx),Math.abs(dy))<22)return;
    move2048(Math.abs(dx)>Math.abs(dy)?(dx>0?"right":"left"):(dy>0?"down":"up"));
  },{passive:true});
}
function move2048(direction){
  if(currentGame!=="2048"||gameFinished)return;
  const result=moveBoard(board2048,direction);if(!result.changed)return;
  board2048=result.board;score2048+=result.score;spawnTile();
  if(score2048>stats.best){stats.best=score2048;saveStats();}
  render2048();
  if(board2048.includes(2048))countSolved();
  else if(!board2048.includes(0)&&!["left","right","up","down"].some(d=>moveBoard(board2048,d).changed))say("棋盘满啦！重新洗牌，再来一局吧。");
}
function startSudoku(){
  $("gameEyebrow").textContent="MINI LOGIC";$("gameTitle").textContent="迷你数独";
  $("gameInstructions").textContent="选中空格，再选择 1–4。每行、每列和每个 2×2 宫格都不能重复。";
  sudokuBoard=[...SUDOKU_PUZZLE];selectedCell=1;renderSudoku();
  $("gameControls").innerHTML='<div class="number-pad">'+[1,2,3,4].map(n=>`<button data-number="${n}">${n}</button>`).join("")+'<button class="erase" data-number="0">⌫</button></div><button class="control-button" id="checkSudoku">检查答案</button><button class="control-button" id="hintSudoku">给我提示</button>';
  $("gameControls").querySelectorAll("[data-number]").forEach(b=>b.addEventListener("click",()=>enterSudoku(Number(b.dataset.number))));
  $("checkSudoku").addEventListener("click",checkSudoku);$("hintSudoku").addEventListener("click",hintSudoku);
  say("先从只有一个可能数字的格子开始吧。");
}
function renderSudoku(){
  $("gameBoard").innerHTML='<div class="sudoku-grid">'+sudokuBoard.map((v,i)=>{
    const fixed=SUDOKU_PUZZLE[i]!==0;
    return `<button class="sudoku-cell ${fixed?"fixed":""} ${selectedCell===i?"selected":""}" data-cell="${i}" ${fixed?"disabled":""}>${v||""}</button>`;
  }).join("")+'</div>';
  $("gameBoard").querySelectorAll("[data-cell]").forEach(b=>b.addEventListener("click",()=>{selectedCell=Number(b.dataset.cell);renderSudoku();}));
}
function enterSudoku(value){
  if(SUDOKU_PUZZLE[selectedCell]){say("这个数字是题目给出的，不能修改哦。");return;}
  sudokuBoard[selectedCell]=value;renderSudoku();
  if(isSudokuSolved(sudokuBoard))countSolved();
}
function checkSudoku(){
  const wrong=sudokuBoard.some((v,i)=>v&&v!==SUDOKU_SOLUTION[i]);
  if(isSudokuSolved(sudokuBoard))countSolved();
  else say(wrong?"有几个数字还不太对，再检查一下行列关系吧。":"目前填入的数字都正确，继续完成剩下的空格！🙂");
}
function hintSudoku(){
  const index=sudokuBoard.findIndex((v,i)=>!v&&SUDOKU_PUZZLE[i]===0);
  if(index<0){say("已经没有空格啦，检查一下答案吧。");return;}
  sudokuBoard[index]=SUDOKU_SOLUTION[index];selectedCell=index;renderSudoku();
  say("送你一个小提示：第 "+(Math.floor(index/4)+1)+" 行第 "+(index%4+1)+" 列。");
  if(isSudokuSolved(sudokuBoard))countSolved();
}
function startNonogram(){
  $("gameEyebrow").textContent="PIXEL PICTURE";$("gameTitle").textContent="像素填填看";
  $("gameInstructions").textContent="根据每行、每列的数字提示涂格子。数字表示连续涂色的格数，空格之间至少隔一格。";
  nonoBoard=Array(25).fill(0);
  const columns=Array.from({length:5},(_,col)=>getClues(NONOGRAM_PATTERN.map(row=>row[col])));
  const rows=NONOGRAM_PATTERN.map(getClues);
  $("gameBoard").innerHTML='<div class="nonogram-wrap"><div></div><div class="col-clues">'+columns.map(c=>`<span>${c.join(" ")}</span>`).join("")+'</div><div class="row-clues">'+rows.map(c=>`<span>${c.join(" ")}</span>`).join("")+'</div><div class="nonogram-grid">'+nonoBoard.map((v,i)=>`<button class="nono-cell" data-nono="${i}" aria-label="第${Math.floor(i/5)+1}行第${i%5+1}列"></button>`).join("")+'</div></div>';
  $("gameBoard").querySelectorAll("[data-nono]").forEach(b=>b.addEventListener("click",()=>toggleNono(Number(b.dataset.nono))));
  $("gameControls").innerHTML='<button class="control-button" id="checkNono">检查图案</button><button class="control-button" id="clearNono">清空重来</button><span class="score-pill">点按涂色 · 再点标记 ×</span>';
  $("checkNono").addEventListener("click",checkNono);$("clearNono").addEventListener("click",startNonogram);
  say("试着先找数字线索最多的那一行吧！");
}
function toggleNono(index){
  if(gameFinished)return;
  nonoBoard[index]=(nonoBoard[index]+1)%3;
  const cell=$("gameBoard").querySelector('[data-nono="'+index+'"]');
  cell.classList.toggle("filled",nonoBoard[index]===1);cell.classList.toggle("marked",nonoBoard[index]===2);
  cell.textContent=nonoBoard[index]===2?"×":"";
}
function checkNono(){
  if(isNonogramSolved(nonoBoard.map(v=>v===1?1:0)))countSolved();
  else say("还差一点点！检查一下每行和每列的连续格子数量。");
}
// Delegated click handling means cards and their CTA buttons both launch the same game.
document.addEventListener("click",event=>{
  const trigger=event.target.closest("[data-game]");
  if(trigger){event.preventDefault();openGame(trigger.dataset.game);}
});
$("backBtn").addEventListener("click",closeGame);
$("restartBtn").addEventListener("click",startGame);
$("dailyBtn").addEventListener("click",()=>openGame("nonogram"));
document.addEventListener("keydown",event=>{
  if(event.key==="Escape"&&currentGame){closeGame();return;}
  if(currentGame!=="2048")return;
  const keys={ArrowLeft:"left",ArrowRight:"right",ArrowUp:"up",ArrowDown:"down"};
  if(keys[event.key]){event.preventDefault();move2048(keys[event.key]);}
});
$("gameOverlay").addEventListener("click",event=>{if(event.target===$("gameOverlay"))closeGame();});
// Keep browser selection and native context menus out of the game surface.
$("gameOverlay").addEventListener("contextmenu", event => event.preventDefault());
$("gameOverlay").addEventListener("selectstart", event => event.preventDefault());
$("gameOverlay").addEventListener("dragstart", event => event.preventDefault());
$("version").textContent="v0.1.1";
renderStats();


// Minesweeper interaction and timing.
const MINE_LEVELS = {
  easy: { label: "初级", rows: 9, cols: 9, mines: 10 },
  medium: { label: "中级", rows: 12, cols: 12, mines: 20 },
  hard: { label: "高级", rows: 16, cols: 16, mines: 40 }
};
let mineLevel = "easy";
let mineBoard = [];
let mineFirstClick = true;
let mineFlags = 0;
let mineSeconds = 0;
let mineTimer = null;
let mineFlagMode = false;
let mineLongPressConsumedIndex = -1;

function stopMineTimer() {
  if (mineTimer !== null) clearInterval(mineTimer);
  mineTimer = null;
}
function startMineTimer() {
  if (mineTimer !== null) return;
  mineTimer = setInterval(() => {
    if (!currentGame || currentGame !== "minesweeper" || gameFinished) { stopMineTimer(); return; }
    mineSeconds += 1;
    const timer = $("mineTimer");
    if (timer) timer.textContent = formatMineTime(mineSeconds);
  }, 1000);
}
function formatMineTime(seconds) {
  const mm = Math.floor(seconds / 60).toString().padStart(2, "0");
  const ss = (seconds % 60).toString().padStart(2, "0");
  return mm + ":" + ss;
}
function startMinesweeper() {
  gameFinished = false;
  stopMineTimer();
  const level = MINE_LEVELS[mineLevel];
  mineBoard = [];
  mineFirstClick = true;
  mineFlags = 0;
  mineSeconds = 0;
  mineFlagMode = false;
  $("gameEyebrow").textContent = "MINESWEEPER";
  $("gameTitle").textContent = "轻松扫雷";
  $("gameInstructions").textContent = "点按翻开格子，长按或右键插旗。第一次点击一定安全；手机也可以切换插旗模式。";
  renderMinesweeper();
  $("gameControls").innerHTML =
    '<div class="mine-difficulties">' +
      Object.entries(MINE_LEVELS).map(([key, value]) =>
        '<button class="control-button ' + (key === mineLevel ? 'active' : '') + '" data-mine-level="' + key + '">' + value.label + '</button>'
      ).join("") +
    '</div><button class="control-button mine-flag-toggle" id="mineFlagMode">⚑ 插旗模式：关</button>';
  $("gameControls").querySelectorAll("[data-mine-level]").forEach(button => {
    button.addEventListener("click", () => { mineLevel = button.dataset.mineLevel; startMinesweeper(); });
  });
  $("mineFlagMode").addEventListener("click", () => {
    mineFlagMode = !mineFlagMode;
    $("mineFlagMode").classList.toggle("active", mineFlagMode);
    $("mineFlagMode").textContent = "⚑ 插旗模式：" + (mineFlagMode ? "开" : "关");
  });
  say("先选一个格子开始吧！第一次点击会自动避开地雷。");
}
function renderMinesweeper() {
  const level = MINE_LEVELS[mineLevel];
  const remaining = level.mines - mineFlags;
  const cells = mineBoard.length ? mineBoard : Array(level.rows * level.cols).fill(null);
  $("gameBoard").innerHTML =
    '<div class="mine-status"><span class="mine-counter">🚩 <b id="mineRemaining">' + remaining + '</b></span>' +
    '<button class="mine-face" id="mineFace" aria-label="重新开始">🙂</button>' +
    '<span class="mine-clock">⏱ <b id="mineTimer">' + formatMineTime(mineSeconds) + '</b></span></div>' +
    '<div class="mine-grid ' + (mineLevel === "hard" ? "mine-grid-hard" : "") + '" style="--mine-cols:' + level.cols + '">' +
    cells.map((cell, index) => {
      if (!cell) return '<button class="mine-cell" data-mine-cell="' + index + '" aria-label="未揭开的格子"></button>';
      let content = "";
      if (cell.flagged) content = "🚩";
      else if (cell.revealed && cell.mine) content = "💣";
      else if (cell.revealed && cell.count) content = cell.count;
      const classes = ["mine-cell", cell.revealed ? "revealed" : "", cell.mine && cell.revealed ? "mine-hit" : "", cell.revealed && cell.count ? "mine-num-" + cell.count : ""].filter(Boolean).join(" ");
      return '<button class="' + classes + '" data-mine-cell="' + index + '" aria-label="' + (cell.revealed ? (cell.mine ? "地雷" : "已揭开 " + cell.count) : (cell.flagged ? "已插旗" : "未揭开的格子")) + '">' + content + '</button>';
    }).join("") + '</div><div class="mine-footnote">左键翻开 · 右键插旗 · 手机可切换插旗模式</div>';
  $("mineFace").addEventListener("click", startMinesweeper);
  $("gameBoard").querySelectorAll("[data-mine-cell]").forEach(button => {
    const index = Number(button.dataset.mineCell);
    let holdTimer = null;
    button.addEventListener("touchstart", () => {
      mineLongPressConsumedIndex = -1;
      holdTimer = setTimeout(() => {
        mineLongPressConsumedIndex = index;
        handleMineFlag(index);
        setTimeout(() => { if (mineLongPressConsumedIndex === index) mineLongPressConsumedIndex = -1; }, 700);
      }, 450);
    }, { passive: true });
    const cancelHold = () => { if (holdTimer !== null) clearTimeout(holdTimer); holdTimer = null; };
    button.addEventListener("touchend", cancelHold, { passive: true });
    button.addEventListener("touchcancel", cancelHold, { passive: true });
    button.addEventListener("touchmove", cancelHold, { passive: true });
    button.addEventListener("click", () => {
      if (mineLongPressConsumedIndex === index) { mineLongPressConsumedIndex = -1; return; }
      handleMineClick(index);
    });
    button.addEventListener("contextmenu", event => { event.preventDefault(); handleMineFlag(index); });
  });
}
function handleMineClick(index) {
  if (gameFinished) return;
  if (mineFlagMode) { handleMineFlag(index); return; }
  if (mineFirstClick) {
    const level = MINE_LEVELS[mineLevel];
    mineBoard = MinesweeperCore.createMinefield(level.rows, level.cols, level.mines, index);
    mineFirstClick = false;
    startMineTimer();
  }
  const result = MinesweeperCore.revealCell(mineBoard, index, MINE_LEVELS[mineLevel].rows, MINE_LEVELS[mineLevel].cols);
  mineBoard = result.board;
  if (result.exploded) {
    gameFinished = true;
    stopMineTimer();
    mineBoard.forEach(cell => { if (cell.mine) cell.revealed = true; });
    renderMinesweeper();
    $("mineFace").textContent = "😵";
    say("哎呀，踩到地雷啦！没关系，再来一局。");
    return;
  }
  renderMinesweeper();
  if (MinesweeperCore.isWon(mineBoard)) {
    stopMineTimer();
    countSolved();
    $("mineFace").textContent = "😎";
  }
}
function handleMineFlag(index) {
  if (gameFinished || mineFirstClick) { say("先翻开一个安全格子，再开始插旗吧。"); return; }
  const cell = mineBoard[index];
  if (!cell || cell.revealed) return;
  if (!cell.flagged && mineFlags >= MINE_LEVELS[mineLevel].mines) { say("旗子已经用完啦，先检查一下已标记的位置。"); return; }
  mineBoard = MinesweeperCore.toggleFlag(mineBoard, index);
  mineFlags += mineBoard[index].flagged ? 1 : -1;
  renderMinesweeper();
}


// Water Sort: tap a bottle, then tap a compatible destination.
let waterLevel = 1;
let waterBoard = [];
let waterInitialBoard = [];
let waterColors = [];
let waterCapacity = 4;
let waterSelected = -1;
let waterMoves = 0;
let waterUndo = [];

function startWaterSort() {
  gameFinished = false;
  const puzzle = WaterSortCore.createPuzzle(waterLevel);
  waterBoard = WaterSortCore.clone(puzzle.board);
  waterInitialBoard = WaterSortCore.clone(puzzle.board);
  waterColors = puzzle.colors;
  waterCapacity = puzzle.capacity;
  waterSelected = -1;
  waterMoves = 0;
  waterUndo = [];
  $("gameEyebrow").textContent = "WATER SORT · LEVEL " + waterLevel;
  $("gameTitle").textContent = "液体排序";
  $("gameInstructions").textContent = "点击一个瓶子，再点击另一个瓶子倒入液体。只能倒入空瓶，或瓶口颜色相同的瓶子。";
  renderWaterSort();
  say("慢慢整理颜色，不着急，找到合适的顺序就好。");
}
function renderWaterSort() {
  const completed = waterBoard.filter(b => b.length === waterCapacity).length;
  $("gameBoard").innerHTML =
    '<div class="water-status"><span>关卡 <b>' + waterLevel + '</b></span><span>倒水次数 <b>' + waterMoves + '</b></span><span>已整理 <b>' + completed + '/' + waterColors.length + '</b></span></div>' +
    '<div class="water-bottles">' + waterBoard.map((bottle, index) =>
      '<button class="water-bottle ' + (waterSelected === index ? 'selected' : '') + '" data-water-bottle="' + index + '" aria-label="第' + (index + 1) + '个瓶子，' + bottle.length + '层液体">' +
        '<span class="water-neck"></span><span class="water-glass">' +
          bottle.map(color => '<i class="water-layer" style="--liquid:' + waterColors[color].color + '"></i>').join("") +
        '</span></button>'
    ).join("") + '</div><div class="water-legend">' + waterColors.map(c => '<span><i style="--liquid:' + c.color + '"></i>' + c.name + '</span>').join("") + '</div>';
  $("gameBoard").querySelectorAll("[data-water-bottle]").forEach(button =>
    button.addEventListener("click", () => handleWaterBottle(Number(button.dataset.waterBottle))));
  $("gameControls").innerHTML =
    '<button class="control-button" id="waterUndo" ' + (waterUndo.length ? '' : 'disabled') + '>↶ 撤销一步</button>' +
    '<button class="control-button" id="waterReset">重新开始</button>';
  $("waterUndo").addEventListener("click", undoWaterMove);
  $("waterReset").addEventListener("click", resetWaterSort);
}
function handleWaterBottle(index) {
  if (gameFinished) return;
  if (waterSelected < 0) {
    if (!waterBoard[index].length) { say("这个瓶子是空的，先选一个有液体的瓶子吧。"); return; }
    waterSelected = index; renderWaterSort(); return;
  }
  if (waterSelected === index) { waterSelected = -1; renderWaterSort(); return; }
  if (WaterSortCore.canPour(waterBoard, waterSelected, index, waterCapacity)) {
    waterUndo.push(WaterSortCore.clone(waterBoard));
    const result = WaterSortCore.pour(waterBoard, waterSelected, index, waterCapacity);
    waterBoard = result.board;
    waterMoves += 1;
    waterSelected = -1;
    renderWaterSort();
    if (WaterSortCore.isSolved(waterBoard, waterCapacity)) {
      countSolved();
      say("整理完成！所有颜色都回到自己的瓶子里啦 ✨");
      $("gameControls").insertAdjacentHTML("beforeend", '<button class="control-button water-next" id="waterNext">下一关 →</button>');
      $("waterNext").addEventListener("click", () => { waterLevel += 1; startWaterSort(); });
    } else {
      say("倒得不错！继续把相同颜色整理到一起。");
    }
    return;
  }
  if (waterBoard[index].length) {
    waterSelected = index;
    renderWaterSort();
    say("已切换选择。只能倒进空瓶或瓶口颜色相同的瓶子。");
  } else {
    say("这个瓶子暂时无法接收液体哦。");
  }
}
function undoWaterMove() {
  if (!waterUndo.length || gameFinished) return;
  waterBoard = waterUndo.pop();
  waterMoves = Math.max(0, waterMoves - 1);
  waterSelected = -1;
  renderWaterSort();
  say("已撤销上一步。");
}
function resetWaterSort() {
  gameFinished = false;
  waterBoard = WaterSortCore.clone(waterInitialBoard);
  waterSelected = -1;
  waterMoves = 0;
  waterUndo = [];
  renderWaterSort();
  say("关卡已重置，再试一次吧。");
}
