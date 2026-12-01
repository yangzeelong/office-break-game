// Water Sort puzzle rules. Bottle arrays are stored bottom-to-top.
(function (root) {
  "use strict";
  const PALETTE = [
    { name: "莓果红", color: "#e98b91" },
    { name: "柠檬黄", color: "#edc96f" },
    { name: "薄荷绿", color: "#8fbea0" },
    { name: "天空蓝", color: "#83b6d2" },
    { name: "葡萄紫", color: "#ad96c9" },
    { name: "蜜桃橙", color: "#e9a77d" }
  ];
  function clone(board) { return board.map(bottle => [...bottle]); }
  function createPuzzle(level = 1, random = Math.random) {
    const colorCount = Math.min(3 + Math.floor((level - 1) / 2), PALETTE.length);
    const capacity = 4;
    const board = Array.from({ length: colorCount + 2 }, (_, i) =>
      i < colorCount ? Array(capacity).fill(i) : []);
    const shuffleMoves = 22 + Math.min(level - 1, 8) * 5;
    for (let move = 0; move < shuffleMoves; move += 1) {
      const choices = [];
      for (let from = 0; from < board.length; from += 1) {
        const source = board[from];
        if (!source.length) continue;
        let run = 1;
        while (run < source.length && source[source.length - 1 - run] === source[source.length - 1]) run += 1;
        for (let to = 0; to < board.length; to += 1) {
          if (to === from || board[to].length >= capacity) continue;
          if (board[to].length && board[to][board[to].length - 1] === source[source.length - 1]) continue;
          choices.push([from, to, Math.min(run, capacity - board[to].length)]);
        }
      }
      if (!choices.length) break;
      const [from, to, maxPour] = choices[Math.floor(random() * choices.length)];
      const amount = 1 + Math.floor(random() * maxPour);
      for (let n = 0; n < amount; n += 1) board[to].push(board[from].pop());
    }
    return { board, colors: PALETTE.slice(0, colorCount), capacity };
  }
  function canPour(board, from, to, capacity = 4) {
    if (!Array.isArray(board) || from === to || !board[from] || !board[to]) return false;
    const source = board[from], target = board[to];
    if (!source.length || target.length >= capacity) return false;
    return !target.length || target[target.length - 1] === source[source.length - 1];
  }
  function pour(board, from, to, capacity = 4) {
    if (!canPour(board, from, to, capacity)) return { board: clone(board), moved: 0 };
    const next = clone(board), source = next[from], target = next[to];
    const color = source[source.length - 1];
    let moved = 0;
    while (source.length && source[source.length - 1] === color && target.length < capacity) {
      target.push(source.pop()); moved += 1;
    }
    return { board: next, moved };
  }
  function isSolved(board, capacity = 4) {
    return board.every(bottle => bottle.length === 0 ||
      (bottle.length === capacity && bottle.every(color => color === bottle[0])));
  }
  root.WaterSortCore = Object.freeze({ PALETTE, clone, createPuzzle, canPour, pour, isSolved });
})(globalThis);
