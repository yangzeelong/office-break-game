// Small, dependency-free Minesweeper rules shared by the browser game and tests.
(function (root) {
  "use strict";
  function neighbors(index, rows, cols) {
    const row = Math.floor(index / cols), col = index % cols, result = [];
    for (let dr = -1; dr <= 1; dr += 1) for (let dc = -1; dc <= 1; dc += 1) {
      if (!dr && !dc) continue;
      const r = row + dr, c = col + dc;
      if (r >= 0 && r < rows && c >= 0 && c < cols) result.push(r * cols + c);
    }
    return result;
  }
  function createMinefield(rows, cols, mineCount, firstIndex, random = Math.random) {
    const total = rows * cols;
    if (!Number.isInteger(rows) || !Number.isInteger(cols) || rows < 2 || cols < 2 || mineCount < 1 || mineCount >= total) throw new RangeError("Invalid minefield dimensions or mine count");
    const safe = new Set([firstIndex, ...neighbors(firstIndex, rows, cols)]);
    let candidates = Array.from({ length: total }, (_, i) => i).filter(i => !safe.has(i));
    if (candidates.length < mineCount) candidates = Array.from({ length: total }, (_, i) => i).filter(i => i !== firstIndex);
    for (let i = candidates.length - 1; i > 0; i -= 1) {
      const j = Math.floor(random() * (i + 1));
      [candidates[i], candidates[j]] = [candidates[j], candidates[i]];
    }
    const mines = new Set(candidates.slice(0, mineCount));
    return Array.from({ length: total }, (_, index) => ({
      mine: mines.has(index), count: neighbors(index, rows, cols).filter(i => mines.has(i)).length,
      revealed: false, flagged: false
    }));
  }
  function revealCell(board, index, rows, cols) {
    const next = board.map(cell => ({ ...cell }));
    const revealed = [];
    if (!next[index] || next[index].flagged || next[index].revealed) return { board: next, revealed, exploded: false };
    if (next[index].mine) {
      next[index].revealed = true;
      revealed.push(index);
      return { board: next, revealed, exploded: true };
    }
    const queue = [index], seen = new Set();
    while (queue.length) {
      const current = queue.shift();
      if (seen.has(current)) continue;
      seen.add(current);
      const cell = next[current];
      if (!cell || cell.revealed || cell.flagged || cell.mine) continue;
      cell.revealed = true;
      revealed.push(current);
      if (cell.count === 0) for (const neighbor of neighbors(current, rows, cols)) {
        if (!seen.has(neighbor) && !next[neighbor].mine && !next[neighbor].flagged) queue.push(neighbor);
      }
    }
    return { board: next, revealed, exploded: false };
  }
  function toggleFlag(board, index) {
    return board.map((cell, i) => i === index && !cell.revealed ? { ...cell, flagged: !cell.flagged } : { ...cell });
  }
  function isWon(board) {
    return board.length > 0 && board.every(cell => cell.mine || cell.revealed);
  }
  root.MinesweeperCore = Object.freeze({ neighbors, createMinefield, revealCell, toggleFlag, isWon });
})(globalThis);
