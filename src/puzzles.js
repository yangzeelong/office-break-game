export const SUDOKU_PUZZLE = [1,0,0,4,0,4,1,0,2,0,4,0,0,3,0,1];
export const SUDOKU_SOLUTION = [1,2,3,4,3,4,1,2,2,1,4,3,4,3,2,1];
export const NONOGRAM_PATTERN = [
  [0,1,1,1,0],
  [1,1,1,1,1],
  [1,1,1,1,1],
  [0,1,1,1,0],
  [0,0,1,0,0]
];
export function mergeLine(line) {
  const values = line.filter(Boolean);
  const merged = [];
  let gained = 0;
  for (let i = 0; i < values.length; i += 1) {
    if (values[i] === values[i + 1]) {
      const value = values[i] * 2;
      merged.push(value);
      gained += value;
      i += 1;
    } else merged.push(values[i]);
  }
  while (merged.length < 4) merged.push(0);
  return { line: merged, gained };
}
export function moveBoard(board, direction) {
  const next = Array(16).fill(0);
  let score = 0;
  for (let index = 0; index < 4; index += 1) {
    let line = [];
    for (let offset = 0; offset < 4; offset += 1) {
      const row = direction === "left" || direction === "right" ? index : offset;
      const col = direction === "left" || direction === "right" ? offset : index;
      line.push(board[row * 4 + col]);
    }
    if (direction === "right" || direction === "down") line.reverse();
    const result = mergeLine(line);
    line = result.line;
    score += result.gained;
    if (direction === "right" || direction === "down") line.reverse();
    for (let offset = 0; offset < 4; offset += 1) {
      const row = direction === "left" || direction === "right" ? index : offset;
      const col = direction === "left" || direction === "right" ? offset : index;
      next[row * 4 + col] = line[offset];
    }
  }
  return { board: next, score, changed: next.some((value, index) => value !== board[index]) };
}
export function getClues(line) {
  const groups = [];
  let count = 0;
  for (const cell of line) {
    if (cell) count += 1;
    else if (count) { groups.push(count); count = 0; }
  }
  if (count) groups.push(count);
  return groups.length ? groups : [0];
}
export function isNonogramSolved(board, pattern = NONOGRAM_PATTERN) {
  return board.length === 25 && board.every((value, index) => (value === 1) === Boolean(pattern[Math.floor(index / 5)][index % 5]));
}
export function isSudokuSolved(board) {
  if (board.length !== 16 || board.some(value => !Number.isInteger(value) || value < 1 || value > 4)) return false;
  for (let row = 0; row < 4; row += 1) {
    const values = board.slice(row * 4, row * 4 + 4);
    if (new Set(values).size !== 4) return false;
  }
  for (let col = 0; col < 4; col += 1) {
    const values = [board[col], board[col + 4], board[col + 8], board[col + 12]];
    if (new Set(values).size !== 4) return false;
  }
  for (let row = 0; row < 4; row += 2) for (let col = 0; col < 4; col += 2) {
    const values = [board[row * 4 + col], board[row * 4 + col + 1], board[(row + 1) * 4 + col], board[(row + 1) * 4 + col + 1]];
    if (new Set(values).size !== 4) return false;
  }
  return true;
}
